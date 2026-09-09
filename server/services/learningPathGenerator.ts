import { GoogleGenAI, Type } from '@google/genai';
import { executeRawSql } from '../db/index.ts';
import { CompetencyGapItem, analyzeTraineeCompetencyGaps } from './recommender.ts';

export interface LearningPathMilestone {
  id: string;
  stepNumber: number;
  phase: 'FOUNDATION' | 'CORE' | 'MASTERY';
  title: string;
  competencyId: string;
  competencyName: string;
  code?: string;
  category: string;
  currentLevel: string;
  targetLevel: string;
  gapScore: number;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'ACQUIRED';
  rationale: string;
  estimatedHours: number;
  practicalProject: string;
  keyTopics: string[];
  verificationCriteria: string;
  matchedCourseId?: string | null;
  course?: {
    id: string;
    title: string;
    category?: string;
    difficulty?: string;
    duration?: string;
  } | null;
  trainer?: {
    id: string;
    fullName: string;
    expertise?: string;
  } | null;
  status: 'RECOMMENDED' | 'IN_PROGRESS' | 'COMPLETED';
  progress: number;
}

export interface GeneratedLearningPathPlan {
  id: string;
  title: string;
  targetRole: string;
  pace: 'FAST_TRACK' | 'BALANCED' | 'IN_DEPTH';
  weeklyHours: number;
  pedagogicalRationale: string;
  summary: string;
  totalEstimatedHours: number;
  estimatedWeeks: number;
  generatedBy: 'gemini_ai' | 'smart_sequencer';
  milestones: LearningPathMilestone[];
  createdAt: string;
  isActive: boolean;
}

export interface GenerateLearningPathOptions {
  traineeId: string;
  traineeName?: string;
  targetRole?: string;
  weeklyHours?: number;
  pace?: 'FAST_TRACK' | 'BALANCED' | 'IN_DEPTH';
  focusCompetencyIds?: string[];
  customGoalPrompt?: string;
}

/**
 * Intelligent rule-based fallback sequencer when Gemini AI key is unavailable or during network limits
 */
export function generateSmartSequencedPath(
  traineeName: string,
  targetRole: string,
  pace: 'FAST_TRACK' | 'BALANCED' | 'IN_DEPTH',
  weeklyHours: number,
  gaps: CompetencyGapItem[],
  availableCourses: any[],
  enrolledMap: Map<string, any>
): GeneratedLearningPathPlan {
  const paceMultiplier = pace === 'FAST_TRACK' ? 0.85 : pace === 'IN_DEPTH' ? 1.3 : 1.0;
  const filteredGaps = gaps.filter((g) => g.gapScore > 0);

  // Group into phases based on priority and fundamental nature
  const milestones: LearningPathMilestone[] = [];
  let stepIndex = 1;

  // Phase 1: Critical and High Foundation
  const foundationGaps = filteredGaps.filter((g) => g.priority === 'CRITICAL' || g.gapScore >= 2);
  // Phase 2: Core functional gaps
  const coreGaps = filteredGaps.filter((g) => g.priority === 'HIGH' && !foundationGaps.includes(g));
  // Phase 3: Mastery and polish
  const masteryGaps = filteredGaps.filter(
    (g) => !foundationGaps.includes(g) && !coreGaps.includes(g)
  );

  const phaseGroups = [
    { phase: 'FOUNDATION' as const, items: foundationGaps.length > 0 ? foundationGaps : filteredGaps.slice(0, 2) },
    { phase: 'CORE' as const, items: coreGaps.length > 0 ? coreGaps : filteredGaps.slice(2, 4) },
    { phase: 'MASTERY' as const, items: masteryGaps.length > 0 ? masteryGaps : filteredGaps.slice(4, 6) },
  ];

  for (const group of phaseGroups) {
    for (const gap of group.items) {
      if (milestones.some((m) => m.competencyId === gap.competencyId)) continue;

      const course = gap.recommendedCourses?.[0] || availableCourses.find((c) => c.category === gap.category) || null;
      const trainer = gap.recommendedTrainers?.[0] || null;
      const enrollment = course ? enrolledMap.get(course.id) : null;
      const estimatedHours = Math.round((gap.gapScore * 10 + 8) * paceMultiplier);

      let rationale = '';
      let practicalProject = '';
      let verificationCriteria = '';

      if (group.phase === 'FOUNDATION') {
        rationale = `Critical prerequisite: Elevating ${gap.name} from ${gap.currentLevel} to eliminate fundamental technical bottlenecks before advancing to complex architecture patterns.`;
        practicalProject = `Build an end-to-end sandbox baseline demonstrating standard patterns and verified error handling for ${gap.name}.`;
        verificationCriteria = `Achieve 80%+ on diagnostic benchmark and submit passing unit/integration tests for the sandbox module.`;
      } else if (group.phase === 'CORE') {
        rationale = `Core operational capability: Reinforces ${gap.name} to advance autonomy and enterprise service reliability aligned with the ${targetRole} roadmap.`;
        practicalProject = `Design and deploy a scalable micro-feature integrating ${gap.name} with real-time audit telemetry.`;
        verificationCriteria = `Code review approval demonstrating security conformance, performance benchmarks, and modular separation.`;
      } else {
        rationale = `Mastery & Leadership: Bridges high-level capability in ${gap.name} to target level ${gap.targetLevel}, preparing for enterprise leadership and governance.`;
        practicalProject = `Author a production-grade blueprint and architectural decision record (ADR) solving an edge-case challenge in ${gap.name}.`;
        verificationCriteria = `Trainer peer evaluation and verified deployment against stress scenarios.`;
      }

      milestones.push({
        id: `lp_milestone_${gap.competencyId}_${Date.now().toString(36)}_${stepIndex}`,
        stepNumber: stepIndex++,
        phase: group.phase,
        title: `${group.phase === 'FOUNDATION' ? 'Essential Foundations:' : group.phase === 'CORE' ? 'Core Acceleration:' : 'Advanced Mastery:'} ${gap.name}`,
        competencyId: gap.competencyId,
        competencyName: gap.name,
        code: gap.code,
        category: gap.category,
        currentLevel: gap.currentLevel,
        targetLevel: gap.targetLevel,
        gapScore: gap.gapScore,
        priority: gap.priority,
        rationale,
        estimatedHours,
        practicalProject,
        keyTopics: [
          `Principles and foundational syntax of ${gap.name}`,
          `Enterprise patterns, performance optimization, and common pitfalls`,
          `Practical implementation in real-world ${targetRole} environments`,
        ],
        verificationCriteria,
        matchedCourseId: course ? course.id : null,
        course: course
          ? {
              id: course.id,
              title: course.title,
              category: course.category,
              difficulty: course.difficulty,
              duration: course.duration,
            }
          : null,
        trainer: trainer
          ? {
              id: trainer.id,
              fullName: trainer.full_name || trainer.fullName,
              expertise: trainer.expertise,
            }
          : null,
        status: enrollment ? (enrollment.is_completed ? 'COMPLETED' : 'IN_PROGRESS') : 'RECOMMENDED',
        progress: enrollment ? (enrollment.progress || 0) : 0,
      });
    }
  }

  const totalEstimatedHours = milestones.reduce((sum, m) => sum + m.estimatedHours, 0);
  const estimatedWeeks = Math.max(1, Math.ceil(totalEstimatedHours / weeklyHours));

  return {
    id: `path_${Date.now()}`,
    title: `${targetRole} Accelerated Competency Pathway`,
    targetRole,
    pace,
    weeklyHours,
    pedagogicalRationale: `This sequenced pathway strategically resolves ${foundationGaps.length} critical and ${coreGaps.length} core competency gaps for ${traineeName}. It applies Bloom's revised taxonomy by ordering foundational concepts before applied systems design and strategic leadership mastery.`,
    summary: `Structured ${estimatedWeeks}-week curriculum covering ${milestones.length} sequentially phased milestones tailored to close competency gaps for the ${targetRole} profile at ${weeklyHours} hours/week.`,
    totalEstimatedHours,
    estimatedWeeks,
    generatedBy: 'smart_sequencer',
    milestones,
    createdAt: new Date().toISOString(),
    isActive: true,
  };
}

/**
 * Generate a personalized learning pathway using Gemini AI model (gemini-3.8-flash)
 */
export async function generateLearningPathWithGemini(
  options: GenerateLearningPathOptions
): Promise<GeneratedLearningPathPlan> {
  const {
    traineeId,
    traineeName = 'Trainee',
    targetRole = 'Senior Technical Practitioner',
    weeklyHours = 10,
    pace = 'BALANCED',
    focusCompetencyIds = [],
    customGoalPrompt = '',
  } = options;

  // 1. Fetch current competency gaps
  const allGaps = await analyzeTraineeCompetencyGaps(traineeId);
  const relevantGaps = focusCompetencyIds.length > 0
    ? allGaps.filter((g) => focusCompetencyIds.includes(g.competencyId))
    : allGaps.filter((g) => g.gapScore > 0);

  // 2. Fetch all published courses in catalog
  const coursesRes = await executeRawSql(
    `SELECT cr.id, cr.title, cr.category, cr.subject, cr.difficulty, cr.duration,
            u.full_name as trainer_name, u.avatar_url as trainer_avatar
     FROM courses cr
     LEFT JOIN users u ON cr.trainer_id = u.id
     WHERE cr.status = 'PUBLISHED'
     ORDER BY cr.created_at DESC`
  );
  const availableCourses = coursesRes.rows || [];

  // 3. Fetch active enrollments
  const enrollRes = await executeRawSql(
    `SELECT course_id, progress, is_completed FROM course_enrollments WHERE trainee_id = $1`,
    [traineeId]
  );
  const enrolledMap = new Map<string, any>();
  for (const row of enrollRes.rows) {
    enrolledMap.set(row.course_id, row);
  }

  // If no gaps detected at all, create a growth pathway from catalog
  const gapsToProcess = relevantGaps.length > 0 ? relevantGaps : allGaps.slice(0, 5);

  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const promptContext = {
        trainee: {
          name: traineeName,
          targetRole,
          weeklyStudyHours: weeklyHours,
          learningPace: pace,
          customGoalNotes: customGoalPrompt || 'Accelerate mastery towards target role while eliminating critical skill gaps.',
        },
        diagnosedCompetencyGaps: gapsToProcess.map((g) => ({
          competencyId: g.competencyId,
          code: g.code,
          name: g.name,
          category: g.category,
          description: g.description,
          currentLevel: g.currentLevel,
          targetLevel: g.targetLevel,
          gapScore: g.gapScore,
          priority: g.priority,
        })),
        availablePlatformCourses: availableCourses.map((c) => ({
          id: c.id,
          title: c.title,
          category: c.category,
          difficulty: c.difficulty,
          duration: c.duration,
        })),
      };

      const systemInstruction = `You are a Principal Enterprise Curriculum Designer and Pedagogical AI Advisor for Capacity Connect.
Your mission is to construct an optimal, highly structured personalized learning path for the trainee based on their diagnosed competency gaps.
Strict Rules:
1. Pedagogical Sequencing: Sequence milestones chronologically across three phases:
   - "FOUNDATION": Prerequisite fundamentals and critical gaps that unlock higher learning.
   - "CORE": Key technical and operational competencies required for autonomous day-to-day proficiency.
   - "MASTERY": Advanced architectural patterns, performance tuning, security hardening, and leadership capstones.
2. Every milestone must have:
   - A clear pedagogical rationale explaining WHY this sequence order is essential (prerequisite flow).
   - An actionable practical hands-on project/exercise to verify competency in a real environment.
   - Key topics bullet points.
   - Realistic estimated hours suited to the chosen pace (${pace}) and weekly commitment (${weeklyHours} hrs/week).
3. Map to available platform courses when a relevant course exists (use matchedCourseId), or specify the required custom module title.
4. Output must be strictly valid JSON conforming to the defined schema.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: [
          {
            text: `Analyze the following trainee competency gaps and platform courses, then generate a personalized, sequenced curriculum pathway:\n\n${JSON.stringify(promptContext, null, 2)}`,
          },
        ],
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'A compelling, professional title for this personalized learning pathway',
              },
              targetRole: {
                type: Type.STRING,
                description: 'The target professional role or career profile',
              },
              pedagogicalRationale: {
                type: Type.STRING,
                description: 'Comprehensive explanation of why this sequence was chosen and how prerequisites unlock subsequent stages',
              },
              summary: {
                type: Type.STRING,
                description: 'Executive summary of the curriculum timeline and expected outcomes',
              },
              totalEstimatedHours: {
                type: Type.INTEGER,
                description: 'Total cumulative hours across all milestones',
              },
              estimatedWeeks: {
                type: Type.INTEGER,
                description: 'Number of calendar weeks to complete given the weekly study hours',
              },
              milestones: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stepNumber: { type: Type.INTEGER },
                    phase: {
                      type: Type.STRING,
                      description: 'FOUNDATION, CORE, or MASTERY',
                    },
                    title: { type: Type.STRING },
                    competencyId: { type: Type.STRING },
                    competencyName: { type: Type.STRING },
                    competencyCode: { type: Type.STRING },
                    category: { type: Type.STRING },
                    currentLevel: { type: Type.STRING },
                    targetLevel: { type: Type.STRING },
                    gapScore: { type: Type.INTEGER },
                    priority: { type: Type.STRING },
                    rationale: {
                      type: Type.STRING,
                      description: 'Pedagogical justification for why this milestone is positioned at this stage',
                    },
                    matchedCourseId: {
                      type: Type.STRING,
                      description: 'ID of an existing platform course matching this milestone, or empty string',
                    },
                    suggestedCourseTitle: { type: Type.STRING },
                    estimatedHours: { type: Type.INTEGER },
                    practicalProject: {
                      type: Type.STRING,
                      description: 'Hands-on practical capstone or lab exercise to validate mastery',
                    },
                    keyTopics: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'List of 3 to 4 core topic highlights',
                    },
                    verificationCriteria: {
                      type: Type.STRING,
                      description: 'Clear criteria required to mark this milestone completed',
                    },
                  },
                  required: [
                    'stepNumber',
                    'phase',
                    'title',
                    'competencyName',
                    'rationale',
                    'estimatedHours',
                    'practicalProject',
                    'keyTopics',
                  ],
                },
              },
            },
            required: [
              'title',
              'targetRole',
              'pedagogicalRationale',
              'summary',
              'totalEstimatedHours',
              'estimatedWeeks',
              'milestones',
            ],
          },
        },
      });

      const rawText = response.text ? response.text.trim() : '';
      if (rawText) {
        const parsed = JSON.parse(rawText);

        // Enrich milestones with actual course & trainer objects and enrollment status
        const enrichedMilestones: LearningPathMilestone[] = parsed.milestones.map(
          (m: any, idx: number) => {
            let matchedCourse = availableCourses.find(
              (c) => c.id === m.matchedCourseId || (m.suggestedCourseTitle && c.title.toLowerCase().includes(m.suggestedCourseTitle.toLowerCase()))
            );

            // If not directly matched, find course in same category
            if (!matchedCourse && m.category) {
              matchedCourse = availableCourses.find((c) => c.category === m.category);
            }

            const enrollment = matchedCourse ? enrolledMap.get(matchedCourse.id) : null;
            const phase = ['FOUNDATION', 'CORE', 'MASTERY'].includes(m.phase?.toUpperCase())
              ? (m.phase.toUpperCase() as 'FOUNDATION' | 'CORE' | 'MASTERY')
              : idx < 2
              ? 'FOUNDATION'
              : idx < 4
              ? 'CORE'
              : 'MASTERY';

            const gap = allGaps.find((g) => g.competencyId === m.competencyId || g.name === m.competencyName);

            return {
              id: `lp_ai_milestone_${idx + 1}_${Date.now().toString(36)}`,
              stepNumber: m.stepNumber || idx + 1,
              phase,
              title: m.title || `Milestone ${idx + 1}: ${m.competencyName}`,
              competencyId: m.competencyId || gap?.competencyId || `comp_${idx + 1}`,
              competencyName: m.competencyName || gap?.name || 'Technical Competency',
              code: m.competencyCode || gap?.code || `CC-GAP-${idx + 1}`,
              category: m.category || gap?.category || 'Technical',
              currentLevel: m.currentLevel || gap?.currentLevel || 'BEGINNER',
              targetLevel: m.targetLevel || gap?.targetLevel || 'ADVANCED',
              gapScore: typeof m.gapScore === 'number' ? m.gapScore : gap?.gapScore || 2,
              priority: m.priority || gap?.priority || 'HIGH',
              rationale: m.rationale || `Critical stepping stone towards ${targetRole} capability.`,
              estimatedHours: m.estimatedHours || 12,
              practicalProject: m.practicalProject || 'Build a verified prototype applying these competency concepts.',
              keyTopics: Array.isArray(m.keyTopics) && m.keyTopics.length > 0 ? m.keyTopics : ['Core principles', 'Implementation patterns', 'Verification'],
              verificationCriteria: m.verificationCriteria || 'Complete assessment scoring at least 80% or submit project.',
              matchedCourseId: matchedCourse ? matchedCourse.id : null,
              course: matchedCourse
                ? {
                    id: matchedCourse.id,
                    title: matchedCourse.title,
                    category: matchedCourse.category,
                    difficulty: matchedCourse.difficulty,
                    duration: matchedCourse.duration,
                  }
                : null,
              trainer: matchedCourse
                ? {
                    id: `trainer_${matchedCourse.id}`,
                    fullName: matchedCourse.trainer_name || 'Lead Instructor',
                    expertise: matchedCourse.category,
                  }
                : null,
              status: enrollment ? (enrollment.is_completed ? 'COMPLETED' : 'IN_PROGRESS') : 'RECOMMENDED',
              progress: enrollment ? enrollment.progress || 0 : 0,
            };
          }
        );

        const totalHours = enrichedMilestones.reduce((acc, curr) => acc + curr.estimatedHours, 0);
        const weeks = Math.max(1, Math.ceil(totalHours / weeklyHours));

        return {
          id: `path_ai_${Date.now()}`,
          title: parsed.title || `${targetRole} AI Sequenced Roadmap`,
          targetRole: parsed.targetRole || targetRole,
          pace,
          weeklyHours,
          pedagogicalRationale: parsed.pedagogicalRationale || 'Synthesized using Gemini AI to sequence prerequisites, applied systems, and mastery capstones.',
          summary: parsed.summary || `Personalized ${weeks}-week roadmap addressing ${enrichedMilestones.length} competency gaps.`,
          totalEstimatedHours: totalHours,
          estimatedWeeks: weeks,
          generatedBy: 'gemini_ai',
          milestones: enrichedMilestones,
          createdAt: new Date().toISOString(),
          isActive: true,
        };
      }
    } catch (geminiErr: any) {
      console.error('Gemini AI Learning Path Generation error, falling back to smart sequencer:', geminiErr);
    }
  }

  // Graceful fallback to smart sequencer
  return generateSmartSequencedPath(
    traineeName,
    targetRole,
    pace,
    weeklyHours,
    gapsToProcess,
    availableCourses,
    enrolledMap
  );
}
