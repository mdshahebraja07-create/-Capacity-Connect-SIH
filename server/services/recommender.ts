import { executeRawSql } from '../db/index.ts';

const LEVEL_WEIGHTS: Record<string, number> = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4,
};

export interface CompetencyGapItem {
  competencyId: string;
  code: string;
  name: string;
  category: string;
  description: string;
  currentLevel: string;
  targetLevel: string;
  gapScore: number;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'ACQUIRED';
  recommendedCourses: any[];
  recommendedTrainers: any[];
}

export async function analyzeTraineeCompetencyGaps(traineeId: string): Promise<CompetencyGapItem[]> {
  // Get all competencies joined with trainee's assessed levels
  const res = await executeRawSql(
    `SELECT 
      c.id, c.code, c.name, c.category, c.description,
      COALESCE(tc.current_level, 'BEGINNER') as current_level,
      COALESCE(tc.target_level, 'ADVANCED') as target_level
     FROM competencies c
     LEFT JOIN trainee_competencies tc 
       ON c.id = tc.competency_id AND tc.trainee_id = $1
     ORDER BY c.category, c.name`,
    [traineeId]
  );

  const gaps: CompetencyGapItem[] = [];

  for (const row of res.rows) {
    const currentWeight = LEVEL_WEIGHTS[row.current_level] || 1;
    const targetWeight = LEVEL_WEIGHTS[row.target_level] || 3;
    const gapScore = Math.max(0, targetWeight - currentWeight);

    let priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'ACQUIRED' = 'MEDIUM';
    if (gapScore >= 2) {
      priority = 'CRITICAL';
    } else if (gapScore === 1) {
      priority = 'HIGH';
    } else if (gapScore === 0) {
      priority = 'ACQUIRED';
    }

    // Find courses mapped to this competency
    const courseRes = await executeRawSql(
      `SELECT cr.id, cr.title, cr.category, cr.subject, cr.difficulty, cr.duration, cr.thumbnail_url,
              cc.level_provided, u.full_name as trainer_name, u.avatar_url as trainer_avatar
       FROM courses cr
       JOIN course_competencies cc ON cr.id = cc.course_id
       JOIN users u ON cr.trainer_id = u.id
       WHERE cc.competency_id = $1 AND cr.status = 'PUBLISHED'
       LIMIT 3`,
      [row.id]
    );

    // Find trainers with expertise in this competency
    const trainerRes = await executeRawSql(
      `SELECT u.id, u.full_name, u.avatar_url, u.years_experience, u.expertise, u.organization,
              tc.expertise_level
       FROM users u
       JOIN trainer_competencies tc ON u.id = tc.trainer_id
       WHERE tc.competency_id = $1 AND u.role = 'TRAINER' AND u.status = 'APPROVED'
       LIMIT 3`,
      [row.id]
    );

    gaps.push({
      competencyId: row.id,
      code: row.code,
      name: row.name,
      category: row.category,
      description: row.description,
      currentLevel: row.current_level,
      targetLevel: row.target_level,
      gapScore,
      priority,
      recommendedCourses: courseRes.rows || [],
      recommendedTrainers: trainerRes.rows || [],
    });
  }

  // Sort by gapScore descending (highest gaps first)
  return gaps.sort((a, b) => b.gapScore - a.gapScore);
}

export async function matchTrainersForTrainee(traineeId: string) {
  // Get trainee's high priority gaps
  const gaps = await analyzeTraineeCompetencyGaps(traineeId);
  const targetCompetencyIds = gaps.filter(g => g.gapScore > 0).map(g => g.competencyId);

  // Get all approved trainers
  const trainersRes = await executeRawSql(
    `SELECT u.id, u.full_name, u.email, u.avatar_url, u.bio, u.years_experience,
            u.expertise, u.subjects, u.qualifications, u.department
     FROM users u
     WHERE u.role = 'TRAINER' AND u.status = 'APPROVED'
     ORDER BY u.years_experience DESC`
  );

  const matchedTrainers: any[] = [];

  for (const trainer of trainersRes.rows) {
    // Get competencies mapped to this trainer
    const trainerCompsRes = await executeRawSql(
      `SELECT tc.competency_id, tc.expertise_level, c.name as competency_name, c.category
       FROM trainer_competencies tc
       JOIN competencies c ON tc.competency_id = c.id
       WHERE tc.trainer_id = $1`,
      [trainer.id]
    );

    const trainerComps = trainerCompsRes.rows || [];
    let matchScore = 0;
    const matchReasons: string[] = [];

    // Experience bonus (up to 30 points)
    const expPoints = Math.min(30, (trainer.years_experience || 0) * 2.5);
    matchScore += expPoints;
    if (trainer.years_experience >= 10) {
      matchReasons.push(`Veteran practitioner (${trainer.years_experience}+ years field experience)`);
    }

    // Direct competency match
    let overlappingComps = 0;
    for (const tc of trainerComps) {
      if (targetCompetencyIds.includes(tc.competency_id)) {
        overlappingComps++;
        const weight = LEVEL_WEIGHTS[tc.expertise_level] || 3;
        matchScore += weight * 15; // up to 60 points
        matchReasons.push(`Holds ${tc.expertise_level} expertise in ${tc.competency_name}`);
      }
    }

    if (overlappingComps > 0 || matchScore > 20) {
      const normalizedScore = Math.min(99, Math.round(matchScore));
      const trainerObj = {
        id: trainer.id,
        fullName: trainer.full_name,
        name: trainer.full_name,
        email: trainer.email,
        avatarUrl: trainer.avatar_url,
        bio: trainer.bio,
        yearsExperience: trainer.years_experience,
        experienceYears: trainer.years_experience,
        expertise: trainer.expertise,
        subjects: trainer.subjects,
        qualifications: trainer.qualifications,
        department: trainer.department,
      };

      matchedTrainers.push({
        ...trainer,
        trainerId: trainer.id,
        id: trainer.id,
        fullName: trainer.full_name,
        avatarUrl: trainer.avatar_url,
        bio: trainer.bio,
        expertise: trainer.expertise || 'Expert Instructor',
        yearsExperience: trainer.years_experience || 5,
        experienceYears: trainer.years_experience || 5,
        organization: trainer.department || 'Capacity Connect Hub',
        matchScore: normalizedScore,
        matchPercentage: normalizedScore,
        matchReasons: matchReasons.slice(0, 3),
        matchReason: matchReasons[0] || 'Strong alignment with your core technical competencies',
        reasons: matchReasons.slice(0, 3),
        matchedCompetencies: matchReasons.slice(0, 3),
        competencies: trainerComps,
        trainer: trainerObj,
      });
    }
  }

  return matchedTrainers.sort((a, b) => b.matchScore - a.matchScore);
}
