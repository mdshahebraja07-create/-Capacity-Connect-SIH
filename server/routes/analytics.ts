import { Router, Request, Response } from 'express';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, requireRole } from '../middleware/auth.ts';
import { calculateTraineeStreak } from '../services/streak.ts';

const router = Router();

// 1. Admin Comprehensive Dashboard & Organizational Capacity Analytics
router.get('/admin', authenticateUser, requireRole('ADMIN'), async (_req: Request, res: Response): Promise<void> => {
  try {
    // Total Trainees
    const traineesRes = await executeRawSql(`SELECT COUNT(*) as count FROM users WHERE role = 'TRAINEE'`);
    const totalTrainees = parseInt(traineesRes.rows[0]?.count || '0', 10);

    // Total Trainers & Pending Trainers
    const trainersRes = await executeRawSql(
      `SELECT 
        COUNT(*) FILTER (WHERE status = 'APPROVED') as approved,
        COUNT(*) FILTER (WHERE status = 'PENDING') as pending,
        COUNT(*) as total
       FROM users WHERE role = 'TRAINER'`
    );
    const approvedTrainers = parseInt(trainersRes.rows[0]?.approved || '0', 10);
    const pendingTrainers = parseInt(trainersRes.rows[0]?.pending || '0', 10);

    // Courses & Statuses
    const coursesRes = await executeRawSql(
      `SELECT 
        COUNT(*) FILTER (WHERE status = 'PUBLISHED') as published,
        COUNT(*) FILTER (WHERE status = 'DRAFT') as draft,
        COUNT(*) as total
       FROM courses`
    );
    const publishedCourses = parseInt(coursesRes.rows[0]?.published || '0', 10);
    const totalCourses = parseInt(coursesRes.rows[0]?.total || '0', 10);

    // Enrollments & Completion Rate
    const enrollRes = await executeRawSql(
      `SELECT 
        COUNT(*) as total_enrollments,
        COUNT(*) FILTER (WHERE is_completed = TRUE) as completed_enrollments,
        COALESCE(AVG(progress), 0) as avg_progress
       FROM course_enrollments`
    );
    const totalEnrollments = parseInt(enrollRes.rows[0]?.total_enrollments || '0', 10);
    const completedEnrollments = parseInt(enrollRes.rows[0]?.completed_enrollments || '0', 10);
    const completionRate = totalEnrollments > 0 ? Math.round((completedEnrollments / totalEnrollments) * 100) : 0;
    const avgProgress = Math.round(parseFloat(enrollRes.rows[0]?.avg_progress || '0'));

    // Assessment Statistics
    const assessStatsRes = await executeRawSql(
      `SELECT 
        COUNT(*) as total_attempts,
        COUNT(*) FILTER (WHERE is_passed = TRUE) as passed_attempts,
        COALESCE(AVG(score_percentage), 0) as avg_score
       FROM assessment_attempts`
    );
    const totalAttempts = parseInt(assessStatsRes.rows[0]?.total_attempts || '0', 10);
    const passedAttempts = parseInt(assessStatsRes.rows[0]?.passed_attempts || '0', 10);
    const avgAssessmentScore = Math.round(parseFloat(assessStatsRes.rows[0]?.avg_score || '0'));

    // Certificates Issued
    const certsRes = await executeRawSql(
      `SELECT 
        COUNT(*) as total_issued,
        COUNT(*) FILTER (WHERE status = 'ACTIVE') as active,
        COUNT(*) FILTER (WHERE status = 'REVOKED') as revoked
       FROM certificates`
    );
    const totalCertificates = parseInt(certsRes.rows[0]?.total_issued || '0', 10);

    // Competency Distribution & Heatmap Matrix
    // Category by Mastery Level (BEGINNER, INTERMEDIATE, ADVANCED, EXPERT)
    const compMatrixRes = await executeRawSql(
      `SELECT 
        c.category,
        COUNT(tc.id) FILTER (WHERE tc.current_level = 'BEGINNER') as beginner_count,
        COUNT(tc.id) FILTER (WHERE tc.current_level = 'INTERMEDIATE') as intermediate_count,
        COUNT(tc.id) FILTER (WHERE tc.current_level = 'ADVANCED') as advanced_count,
        COUNT(tc.id) FILTER (WHERE tc.current_level = 'EXPERT') as expert_count,
        COUNT(tc.id) as total_assessed
       FROM competencies c
       LEFT JOIN trainee_competencies tc ON c.id = tc.competency_id
       GROUP BY c.category
       ORDER BY c.category`
    );

    // Skill Shortages (Highest Gap Competencies)
    const shortagesRes = await executeRawSql(
      `SELECT 
        c.name, c.code, c.category,
        COUNT(tc.id) as learners_count,
        COUNT(tc.id) FILTER (WHERE tc.current_level = 'BEGINNER' AND tc.target_level IN ('ADVANCED', 'EXPERT')) as critical_gap_count
       FROM competencies c
       LEFT JOIN trainee_competencies tc ON c.id = tc.competency_id
       GROUP BY c.id, c.name, c.code, c.category
       ORDER BY critical_gap_count DESC, learners_count DESC
       LIMIT 5`
    );

    // Pre vs Post Test Score Improvement Trends
    const prePostRes = await executeRawSql(
      `SELECT 
        c.title as course_title,
        COALESCE(AVG(pre_att.score_percentage), 0) as pre_avg,
        COALESCE(AVG(post_att.score_percentage), 0) as post_avg
       FROM courses c
       LEFT JOIN assessments pre_a ON pre_a.course_id = c.id AND pre_a.type = 'PRE_TEST'
       LEFT JOIN assessment_attempts pre_att ON pre_att.assessment_id = pre_a.id
       LEFT JOIN assessments post_a ON post_a.course_id = c.id AND post_a.type = 'POST_TEST'
       LEFT JOIN assessment_attempts post_att ON post_att.assessment_id = post_a.id
       WHERE c.status = 'PUBLISHED'
       GROUP BY c.id, c.title
       HAVING COUNT(pre_att.id) > 0 OR COUNT(post_att.id) > 0
       LIMIT 5`
    );

    const improvementData = prePostRes.rows.map((r: any) => ({
      courseTitle: r.course_title,
      preScore: Math.round(parseFloat(r.pre_avg)),
      postScore: Math.round(parseFloat(r.post_avg)),
      delta: Math.round(parseFloat(r.post_avg)) - Math.round(parseFloat(r.pre_avg)),
    }));

    res.json({
      overview: {
        totalTrainees,
        approvedTrainers,
        pendingTrainers,
        totalCourses,
        publishedCourses,
        totalEnrollments,
        completedEnrollments,
        completionRate,
        avgProgress,
        totalAttempts,
        passedAttempts,
        avgAssessmentScore,
        totalCertificates,
      },
      competencyHeatmap: compMatrixRes.rows || [],
      skillShortages: shortagesRes.rows || [],
      improvementTrends: improvementData,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate admin analytics: ' + err.message });
  }
});

// 2. Trainer Analytics
router.get('/trainer', authenticateUser, requireRole('TRAINER', 'ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const trainerId = req.user!.id;

    // Courses by trainer
    const coursesRes = await executeRawSql(
      `SELECT c.id, c.title, c.category, c.status,
              (SELECT COUNT(*) FROM course_enrollments ce WHERE ce.course_id = c.id) as enrollments,
              (SELECT COUNT(*) FROM course_enrollments ce WHERE ce.course_id = c.id AND ce.is_completed = TRUE) as completions
       FROM courses c
       WHERE c.trainer_id = $1
       ORDER BY c.created_at DESC`,
      [trainerId]
    );

    // Assessment performance in trainer's courses
    const assessPerfRes = await executeRawSql(
      `SELECT a.title, a.type,
              COUNT(aa.id) as attempts_count,
              COALESCE(AVG(aa.score_percentage), 0) as avg_score,
              COUNT(aa.id) FILTER (WHERE aa.is_passed = TRUE) as passed_count
       FROM assessments a
       JOIN courses c ON a.course_id = c.id
       LEFT JOIN assessment_attempts aa ON aa.assessment_id = a.id
       WHERE c.trainer_id = $1
       GROUP BY a.id, a.title, a.type`,
      [trainerId]
    );

    // Resources uploaded count
    const resCountRes = await executeRawSql(
      `SELECT COUNT(*) as count, COALESCE(SUM(file_size), 0) as total_bytes FROM resources WHERE trainer_id = $1`,
      [trainerId]
    );

    res.json({
      courses: coursesRes.rows || [],
      assessmentPerformance: assessPerfRes.rows || [],
      resourcesCount: parseInt(resCountRes.rows[0]?.count || '0', 10),
      totalResourceBytes: parseInt(resCountRes.rows[0]?.total_bytes || '0', 10),
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate trainer analytics: ' + err.message });
  }
});

// 3. Trainee Personal Analytics & Streak
router.get('/trainee', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const traineeId = req.user!.id;

    // Streak and duration
    const streakInfo = await calculateTraineeStreak(traineeId);

    // Enrollments overview
    const enrollRes = await executeRawSql(
      `SELECT COUNT(*) as total_enrolled,
              COUNT(*) FILTER (WHERE is_completed = TRUE) as completed,
              COALESCE(AVG(progress), 0) as avg_progress
       FROM course_enrollments WHERE trainee_id = $1`,
      [traineeId]
    );

    // Assessments overview
    const assessRes = await executeRawSql(
      `SELECT COUNT(*) as total_taken,
              COUNT(*) FILTER (WHERE is_passed = TRUE) as passed,
              COALESCE(AVG(score_percentage), 0) as avg_score
       FROM assessment_attempts WHERE trainee_id = $1`,
      [traineeId]
    );

    // Certificates earned
    const certCountRes = await executeRawSql(
      `SELECT COUNT(*) as count FROM certificates WHERE trainee_id = $1 AND status = 'ACTIVE'`,
      [traineeId]
    );

    res.json({
      streak: streakInfo,
      courses: {
        enrolled: parseInt(enrollRes.rows[0]?.total_enrolled || '0', 10),
        completed: parseInt(enrollRes.rows[0]?.completed || '0', 10),
        avgProgress: Math.round(parseFloat(enrollRes.rows[0]?.avg_progress || '0')),
      },
      assessments: {
        totalTaken: parseInt(assessRes.rows[0]?.total_taken || '0', 10),
        passed: parseInt(assessRes.rows[0]?.passed || '0', 10),
        avgScore: Math.round(parseFloat(assessRes.rows[0]?.avg_score || '0')),
      },
      certificatesEarned: parseInt(certCountRes.rows[0]?.count || '0', 10),
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate trainee analytics: ' + err.message });
  }
});

export default router;
