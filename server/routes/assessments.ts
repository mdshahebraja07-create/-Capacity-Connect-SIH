import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import multer from 'multer';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, requireRole, requireApprovedStatus, optionalAuth } from '../middleware/auth.ts';
import { recordAuditLog } from '../middleware/audit.ts';
import { recordTraineeActivity } from '../services/streak.ts';
import { extractTextFromPdf, generateQuizFromContent } from '../services/quizGenerator.ts';
import { generateSmartQuestionsWithAi } from '../services/aiQuestionGenerator.ts';
import { evaluateUserBadges } from './achievements.ts';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB max for PDF/notes
});

// 1. List Assessments
router.get('/', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId, type } = req.query;

    let query = `
      SELECT a.id, a.course_id, a.title, a.description, a.type,
             a.time_limit_minutes, a.pass_percentage, a.max_attempts, a.status,
             a.deadline, a.created_by, a.created_at,
             c.title as course_title,
             u.full_name as author_name,
             (SELECT COUNT(*) FROM assessment_questions aq WHERE aq.assessment_id = a.id) as question_count
      FROM assessments a
      LEFT JOIN courses c ON a.course_id = c.id
      JOIN users u ON a.created_by = u.id
      WHERE a.status = 'PUBLISHED'
    `;
    const params: any[] = [];

    if (courseId) {
      params.push(courseId);
      query += ` AND a.course_id = $${params.length}`;
    }

    if (type) {
      params.push(type);
      query += ` AND a.type = $${params.length}`;
    }

    query += ` ORDER BY a.created_at DESC`;

    const assessRes = await executeRawSql(query, params);
    res.json({ assessments: assessRes.rows || [] });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch assessments: ' + err.message });
  }
});

// 2. Get Assessment for Active Taking (CRITICAL SECURITY: is_correct is NEVER sent to client)
router.get('/:id/take', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const assessmentId = req.params.id;
    const traineeId = req.user!.id;

    const assessRes = await executeRawSql(
      `SELECT a.id, a.course_id, a.title, a.description, a.type,
              a.time_limit_minutes, a.pass_percentage, a.max_attempts, a.status,
              a.deadline, c.title as course_title
       FROM assessments a
       LEFT JOIN courses c ON a.course_id = c.id
       WHERE a.id = $1 LIMIT 1`,
      [assessmentId]
    );

    if (!assessRes || !assessRes.rows || assessRes.rows.length === 0) {
      res.status(404).json({ error: 'Assessment not found.' });
      return;
    }

    const assessment = assessRes.rows[0];

    // Check attempts already completed
    const attemptsRes = await executeRawSql(
      `SELECT COUNT(*) as count FROM assessment_attempts WHERE assessment_id = $1 AND trainee_id = $2`,
      [assessmentId, traineeId]
    );
    const completedAttempts = parseInt(attemptsRes.rows[0]?.count || '0', 10);

    if (completedAttempts >= assessment.max_attempts && req.user!.role !== 'ADMIN') {
      res.status(403).json({
        error: `Attempt limit reached (${completedAttempts}/${assessment.max_attempts}). You cannot take this assessment again.`,
        completedAttempts,
        maxAttempts: assessment.max_attempts,
      });
      return;
    }

    // Get Questions in order
    const questionsRes = await executeRawSql(
      `SELECT id, question_text, order_index, points
       FROM assessment_questions
       WHERE assessment_id = $1
       ORDER BY order_index ASC`,
      [assessmentId]
    );

    const questions: any[] = [];
    for (const q of questionsRes.rows) {
      // Fetch options WITHOUT is_correct column!
      const optsRes = await executeRawSql(
        `SELECT id, option_text, order_index
         FROM assessment_options
         WHERE question_id = $1
         ORDER BY order_index ASC`,
        [q.id]
      );
      questions.push({
        id: q.id,
        questionText: q.question_text,
        orderIndex: q.order_index,
        points: q.points,
        options: optsRes.rows || [],
      });
    }

    res.json({
      assessment: {
        ...assessment,
        completedAttempts,
        questions,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to load assessment: ' + err.message });
  }
});

// 3. Submit Assessment for Server-Side Grading
router.post('/:id/submit', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const assessmentId = req.params.id;
    const traineeId = req.user!.id;
    const { answers, startedAt } = req.body; // answers: { [questionId: string]: optionId }

    if (!answers || typeof answers !== 'object') {
      res.status(400).json({ error: 'Answers payload is required.' });
      return;
    }

    const assessRes = await executeRawSql(
      `SELECT a.id, a.course_id, a.title, a.type, a.pass_percentage, a.max_attempts
       FROM assessments a WHERE a.id = $1`,
      [assessmentId]
    );

    if (!assessRes || !assessRes.rows || assessRes.rows.length === 0) {
      res.status(404).json({ error: 'Assessment not found.' });
      return;
    }

    const assessment = assessRes.rows[0];

    // Check attempts count
    const attemptCountRes = await executeRawSql(
      `SELECT COUNT(*) as count FROM assessment_attempts WHERE assessment_id = $1 AND trainee_id = $2`,
      [assessmentId, traineeId]
    );
    const attemptNumber = parseInt(attemptCountRes.rows[0]?.count || '0', 10) + 1;

    // Fetch all questions and their correct options securely
    const questionsRes = await executeRawSql(
      `SELECT id, question_text, explanation FROM assessment_questions WHERE assessment_id = $1`,
      [assessmentId]
    );

    let totalQuestions = questionsRes.rows.length;
    let correctCount = 0;
    const feedbackDetails: any[] = [];

    for (const q of questionsRes.rows) {
      const userAns = answers[q.id];

      // Query real correct option(s) from DB
      const correctOptRes = await executeRawSql(
        `SELECT id, option_text FROM assessment_options WHERE question_id = $1 AND is_correct = TRUE`,
        [q.id]
      );

      const correctOptions = correctOptRes.rows || [];
      const primaryCorrect = correctOptions[0];
      let isCorrect = false;

      if (userAns !== undefined && userAns !== null && String(userAns).trim() !== '') {
        // 1. Check direct Option ID match (Standard for MCQ & TRUE_FALSE)
        const matchedById = correctOptions.some((opt: any) => opt.id === userAns);
        if (matchedById) {
          isCorrect = true;
        } else {
          // 2. Check textual match (Case-insensitive trimmed comparison for FILL_BLANK & text answers)
          const cleanUserAns = String(userAns).trim().toLowerCase();
          const matchedByText = correctOptions.some((opt: any) => {
            const cleanOptText = String(opt.option_text || '').trim().toLowerCase();
            return cleanOptText === cleanUserAns;
          });
          if (matchedByText) {
            isCorrect = true;
          }
        }
      }

      if (isCorrect) {
        correctCount++;
      }

      feedbackDetails.push({
        questionId: q.id,
        questionText: q.question_text,
        selectedAnswer: userAns,
        correctOptionText: primaryCorrect ? primaryCorrect.option_text : null,
        isCorrect,
        explanation: q.explanation,
      });
    }

    const scorePercentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const isPassed = scorePercentage >= assessment.pass_percentage;

    const attemptId = 'att_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    await executeRawSql(
      `INSERT INTO assessment_attempts (
        id, assessment_id, trainee_id, attempt_number, started_at,
        submitted_at, score_percentage, is_passed, total_questions,
        correct_answers, user_answers
      ) VALUES ($1, $2, $3, $4, COALESCE($5, NOW()), NOW(), $6, $7, $8, $9, $10)`,
      [
        attemptId,
        assessmentId,
        traineeId,
        attemptNumber,
        startedAt ? new Date(startedAt) : new Date(),
        scorePercentage,
        isPassed,
        totalQuestions,
        correctCount,
        JSON.stringify(answers),
      ]
    );

    // Gamification: Award XP points and track streak
    const xpAward = isPassed ? 100 : 25;
    try {
      await executeRawSql(
        `UPDATE gamification_streaks
         SET total_xp = total_xp + $1, updated_at = NOW()
         WHERE user_id = $2`,
        [xpAward, traineeId]
      );
    } catch {
      // Non-blocking if table update deferred
    }

    // Record activity for streak tracking
    await recordTraineeActivity(traineeId, xpAward, 'ASSESSMENT');

    // Evaluate badges for unlocking
    let newlyUnlockedBadges: any[] = [];
    try {
      const badgeResult = await evaluateUserBadges(traineeId);
      newlyUnlockedBadges = badgeResult?.newlyUnlocked || [];
    } catch {
      // Non-blocking
    }

    // Notify trainee
    const notifId = 'notif_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    await executeRawSql(
      `INSERT INTO notifications (id, userId, title, message, type, is_read, link_url, created_at)
       VALUES ($1, $2, $3, $4, $5, FALSE, $6, NOW())`,
      [
        notifId,
        traineeId,
        `Assessment Result: ${isPassed ? 'Passed' : 'Needs Review'}`,
        `You scored ${scorePercentage}% on "${assessment.title}". (Passing threshold: ${assessment.pass_percentage}%)`,
        isPassed ? 'SUCCESS' : 'WARNING',
        `/assessments`,
      ]
    );

    res.json({
      message: 'Assessment graded successfully.',
      result: {
        attemptId,
        attemptNumber,
        scorePercentage,
        isPassed,
        totalQuestions,
        correctCount,
        passPercentage: assessment.pass_percentage,
        feedback: feedbackDetails,
      },
    });
  } catch (err: any) {
    console.error('[Assessment Submit Error]:', err);
    res.status(500).json({ error: 'Grading failed: ' + err.message });
  }
});

// 4. Get Trainee History & Pre/Post Test Comparison
router.get('/trainee/history', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const traineeId = req.user!.id;

    const attemptsRes = await executeRawSql(
      `SELECT aa.id, aa.assessment_id, aa.attempt_number, aa.submitted_at,
              aa.score_percentage, aa.is_passed, aa.total_questions, aa.correct_answers,
              a.title as assessment_title, a.type as assessment_type, a.pass_percentage,
              c.id as course_id, c.title as course_title
       FROM assessment_attempts aa
       JOIN assessments a ON aa.assessment_id = a.id
       LEFT JOIN courses c ON a.course_id = c.id
       WHERE aa.trainee_id = $1
       ORDER BY aa.submitted_at DESC`,
      [traineeId]
    );

    // Calculate Pre vs Post training score improvements
    const courseComparisons: any[] = [];
    const groupedByCourse = new Map<string, any[]>();

    for (const att of attemptsRes.rows) {
      if (att.course_id) {
        if (!groupedByCourse.has(att.course_id)) {
          groupedByCourse.set(att.course_id, []);
        }
        groupedByCourse.get(att.course_id)!.push(att);
      }
    }

    for (const [cId, attempts] of groupedByCourse.entries()) {
      const preTest = attempts.find(a => a.assessment_type === 'PRE_TEST');
      const postTest = attempts.find(a => a.assessment_type === 'POST_TEST');

      if (preTest && postTest) {
        const improvement = (postTest.score_percentage || 0) - (preTest.score_percentage || 0);
        courseComparisons.push({
          courseId: cId,
          courseTitle: preTest.course_title,
          preScore: preTest.score_percentage,
          postScore: postTest.score_percentage,
          improvementPercentagePoints: improvement,
        });
      }
    }

    res.json({
      attempts: attemptsRes.rows || [],
      prePostComparisons: courseComparisons,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve assessment history: ' + err.message });
  }
});

// 5. Create Assessment (Trainer or Admin)
router.post('/', authenticateUser, requireRole('TRAINER', 'ADMIN'), requireApprovedStatus, async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      courseId,
      title,
      description,
      type = 'STANDALONE',
      timeLimitMinutes = 30,
      passPercentage = 70,
      maxAttempts = 3,
      deadline,
      questions,
    } = req.body;

    if (!title || !Array.isArray(questions) || questions.length === 0) {
      res.status(400).json({ error: 'Assessment title and at least one question are required.' });
      return;
    }

    const assessmentId = 'assess_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    await executeRawSql(
      `INSERT INTO assessments (
        id, course_id, title, description, type, time_limit_minutes,
        pass_percentage, max_attempts, status, deadline, created_by, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PUBLISHED', $9, $10, NOW())`,
      [
        assessmentId,
        courseId || null,
        title.trim(),
        description || null,
        type,
        parseInt(timeLimitMinutes, 10),
        parseInt(passPercentage, 10),
        parseInt(maxAttempts, 10),
        deadline ? new Date(deadline) : null,
        req.user!.id,
      ]
    );

    // Insert questions and options
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const qId = 'q_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

      await executeRawSql(
        `INSERT INTO assessment_questions (id, assessment_id, question_text, order_index, explanation, points)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [qId, assessmentId, q.questionText, i, q.explanation || null, q.points || 1]
      );

      if (Array.isArray(q.options)) {
        for (let j = 0; j < q.options.length; j++) {
          const opt = q.options[j];
          const optId = 'opt_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
          await executeRawSql(
            `INSERT INTO assessment_options (id, question_id, option_text, is_correct, order_index)
             VALUES ($1, $2, $3, $4, $5)`,
            [optId, qId, opt.optionText, !!opt.isCorrect, j]
          );
        }
      }
    }

    res.status(201).json({
      message: 'Assessment created successfully.',
      assessmentId,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create assessment: ' + err.message });
  }
});

// 6.5 AI Question Generator for Trainers (MCQ, True/False, Fill in Blanks)
router.post(
  '/ai-generate-questions',
  authenticateUser,
  requireRole('TRAINER', 'ADMIN'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { topic, courseTitle, difficulty, questionCount, types, contextNotes } = req.body;

      if (!topic || topic.trim().length === 0) {
        res.status(400).json({ error: 'Topic is required to generate questions.' });
        return;
      }

      const result = await generateSmartQuestionsWithAi({
        topic: topic.trim(),
        courseTitle,
        difficulty: difficulty || 'INTERMEDIATE',
        questionCount: questionCount ? parseInt(questionCount, 10) : 5,
        types: Array.isArray(types) && types.length > 0 ? types : ['MCQ', 'TRUE_FALSE', 'FILL_BLANK'],
        contextNotes,
      });

      res.json({
        success: true,
        ...result,
      });
    } catch (err: any) {
      res.status(500).json({ error: 'AI question generation failed: ' + err.message });
    }
  }
);

// 6.6 Publish Reviewed & Edited Assessment (Human-in-the-loop review-edit-publish)
router.post(
  '/publish-reviewed',
  authenticateUser,
  requireRole('TRAINER', 'ADMIN'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        courseId,
        title,
        description,
        type = 'STANDALONE',
        timeLimitMinutes = 15,
        passPercentage = 70,
        maxAttempts = 3,
        deadline,
        questions,
      } = req.body;

      if (!title || !Array.isArray(questions) || questions.length === 0) {
        res.status(400).json({ error: 'Title and at least one question are required.' });
        return;
      }

      const assessmentId = 'ass_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

      await executeRawSql(
        `INSERT INTO assessments (
          id, course_id, title, description, type, time_limit_minutes,
          pass_percentage, max_attempts, status, deadline, created_by, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PUBLISHED', $9, $10, NOW())`,
        [
          assessmentId,
          courseId || null,
          title.trim(),
          description || null,
          type,
          parseInt(timeLimitMinutes, 10) || 15,
          parseInt(passPercentage, 10) || 70,
          parseInt(maxAttempts, 10) || 3,
          deadline ? new Date(deadline) : null,
          req.user!.id,
        ]
      );

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const qId = 'q_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

        await executeRawSql(
          `INSERT INTO assessment_questions (id, assessment_id, question_text, order_index, explanation, points)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [qId, assessmentId, q.questionText, i, q.explanation || null, q.points || (q.type === 'TRUE_FALSE' ? 5 : 10)]
        );

        if (q.type === 'FILL_BLANK') {
          // Store canonical answer as correct option
          const optId = 'opt_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
          const answerText = q.fillBlankAnswer || (Array.isArray(q.options) && q.options[0]) || 'Answer';
          await executeRawSql(
            `INSERT INTO assessment_options (id, question_id, option_text, is_correct, order_index)
             VALUES ($1, $2, $3, TRUE, 0)`,
            [optId, qId, answerText]
          );
        } else {
          // MCQ or TRUE_FALSE
          const optionsList = Array.isArray(q.options) && q.options.length > 0 ? q.options : ['True', 'False'];
          for (let j = 0; j < optionsList.length; j++) {
            const optText = optionsList[j];
            const isCorrect = j === (q.correctIndex || 0);
            const optId = 'opt_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
            await executeRawSql(
              `INSERT INTO assessment_options (id, question_id, option_text, is_correct, order_index)
               VALUES ($1, $2, $3, $4, $5)`,
              [optId, qId, optText, isCorrect, j]
            );
          }
        }
      }

      await recordAuditLog({
        actorId: req.user!.id,
        actorEmail: req.user!.email || 'trainer@capacityconnect.org',
        actorRole: req.user!.role,
        action: 'CREATE_ASSESSMENT',
        targetType: 'ASSESSMENT',
        targetId: assessmentId,
        ipAddress: req.ip,
        metadata: {
          title,
          questionsCount: questions.length,
        },
      });

      res.status(201).json({
        message: 'Smart Assessment published successfully.',
        assessmentId,
      });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to publish assessment: ' + err.message });
    }
  }
);

// 7. Generate MCQ Quiz from Uploaded PDF or Notes (for Trainees and Trainers)
router.post(
  '/generate-quiz',
  optionalAuth,
  upload.single('file'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      let textContent = '';
      let sourceType: 'pdf' | 'notes' = 'notes';
      let sourceName = req.body.title || 'Study Material';

      // 1. If file uploaded
      if (req.file) {
        const mime = req.file.mimetype;
        const originalName = req.file.originalname;
        sourceName = originalName;

        if (mime === 'application/pdf' || originalName.toLowerCase().endsWith('.pdf')) {
          sourceType = 'pdf';
          textContent = await extractTextFromPdf(req.file.buffer);
        } else {
          // Text/Markdown file
          sourceType = 'notes';
          textContent = req.file.buffer.toString('utf-8');
        }
      } else if (req.body.notes && typeof req.body.notes === 'string') {
        // 2. If notes text pasted
        sourceType = 'notes';
        textContent = req.body.notes.trim();
      }

      if (!textContent || textContent.trim().length < 20) {
        res.status(400).json({
          error: 'Please provide sufficient text or upload a valid PDF document with study notes (minimum 20 characters).',
        });
        return;
      }

      const questionCount = parseInt(req.body.questionCount || '5', 10);
      const difficulty = req.body.difficulty || 'MEDIUM';
      const title = req.body.title?.trim() || `Quiz: ${sourceName}`;

      const quizResult = await generateQuizFromContent(textContent, {
        title,
        sourceType,
        sourceName,
        questionCount,
        difficulty,
      });

      // If user is authenticated as trainee, record streak activity
      if (req.user && req.user.role === 'TRAINEE') {
        try {
          await recordTraineeActivity(req.user.id, 10, 'ASSESSMENT');
        } catch (e) {
          // Non-blocking
        }
      }

      res.json({
        success: true,
        quiz: quizResult,
      });
    } catch (err: any) {
      console.error('Quiz generation route error:', err);
      res.status(500).json({ error: 'Quiz generation failed: ' + (err.message || 'Unknown error') });
    }
  }
);

export default router;
