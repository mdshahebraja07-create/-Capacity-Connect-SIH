import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { executeRawSql } from '../db/index.ts';
import { authenticateUser, requireRole, optionalAuth } from '../middleware/auth.ts';

const router = Router();

// In-memory / DB storage for opportunities
interface StoredOpportunity {
  id: string;
  title: string;
  company: string;
  location: string;
  type: 'FULL_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'PROJECT';
  workplaceType: 'REMOTE' | 'HYBRID' | 'ONSITE';
  salaryRange: string;
  description: string;
  requiredCompetencies: Array<{
    name: string;
    category: string;
    minimumLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
  }>;
  postedAt: string;
  deadline?: string;
  applicantCount: number;
}

const DEFAULT_OPPORTUNITIES: StoredOpportunity[] = [
  {
    id: 'opp_cloud_arch_lead',
    title: 'Senior Cloud Solutions Architect',
    company: 'Nexus Distributed Labs',
    location: 'San Francisco, CA / Remote',
    type: 'FULL_TIME',
    workplaceType: 'REMOTE',
    salaryRange: '$165,000 - $210,000',
    description: 'Lead enterprise multi-cloud migrations and design fault-tolerant microservice topologies using Kubernetes, Raft-based distributed stores, and automated GitOps pipelines.',
    requiredCompetencies: [
      { name: 'Cloud Native Architecture', category: 'Infrastructure', minimumLevel: 'ADVANCED' },
      { name: 'Distributed Systems Consensus', category: 'Backend Systems', minimumLevel: 'ADVANCED' },
      { name: 'Kubernetes & Container Orchestration', category: 'DevOps', minimumLevel: 'INTERMEDIATE' },
      { name: 'Microservices Design', category: 'Architecture', minimumLevel: 'INTERMEDIATE' },
    ],
    postedAt: '2 days ago',
    deadline: 'In 3 weeks',
    applicantCount: 14,
  },
  {
    id: 'opp_devops_sre',
    title: 'Site Reliability & Platform Engineer',
    company: 'FinSphere Payments',
    location: 'New York, NY / Hybrid',
    type: 'FULL_TIME',
    workplaceType: 'HYBRID',
    salaryRange: '$145,000 - $180,000',
    description: 'Ensure 99.999% SLA across high-throughput financial settlement pipelines. Drive zero-downtime canary deployments and mutual TLS microservice governance.',
    requiredCompetencies: [
      { name: 'CI/CD Pipelines & Automation', category: 'DevOps', minimumLevel: 'ADVANCED' },
      { name: 'Zero-Trust Security & mTLS', category: 'Security', minimumLevel: 'INTERMEDIATE' },
      { name: 'Distributed Systems Consensus', category: 'Backend Systems', minimumLevel: 'INTERMEDIATE' },
    ],
    postedAt: '4 days ago',
    deadline: 'In 2 weeks',
    applicantCount: 21,
  },
  {
    id: 'opp_ai_platform',
    title: 'Full-Stack AI & GenAI Systems Engineer',
    company: 'Cognitive Engine AI',
    location: 'Seattle, WA / Remote',
    type: 'FULL_TIME',
    workplaceType: 'REMOTE',
    salaryRange: '$150,000 - $195,000',
    description: 'Design interactive AI workflows, grounding engines, and multimodal pipeline integrations utilizing modern GenAI architectures with React frontends.',
    requiredCompetencies: [
      { name: 'TypeScript & Modern Full-Stack Systems', category: 'Full-Stack', minimumLevel: 'ADVANCED' },
      { name: 'GenAI Model Integration', category: 'AI/ML', minimumLevel: 'INTERMEDIATE' },
      { name: 'RESTful API Design', category: 'Backend Systems', minimumLevel: 'ADVANCED' },
    ],
    postedAt: 'Just now',
    deadline: 'In 4 weeks',
    applicantCount: 8,
  },
  {
    id: 'opp_sec_analyst',
    title: 'Cloud Security & Identity Architect',
    company: 'Aegis Cyber Defense',
    location: 'Austin, TX / Remote',
    type: 'CONTRACT',
    workplaceType: 'REMOTE',
    salaryRange: '$95 - $130 / hour',
    description: 'Architect OAuth2 / OpenID Connect authorization servers, role-based access control, and cryptographic audit logs for enterprise defense platforms.',
    requiredCompetencies: [
      { name: 'OAuth2 & Identity Governance', category: 'Security', minimumLevel: 'ADVANCED' },
      { name: 'Microservices Design', category: 'Architecture', minimumLevel: 'INTERMEDIATE' },
      { name: 'Database Security & Auditing', category: 'Data', minimumLevel: 'INTERMEDIATE' },
    ],
    postedAt: '1 week ago',
    deadline: 'In 10 days',
    applicantCount: 19,
  },
];

// In-memory state for user applications
const appliedOpportunitiesMap = new Map<string, Set<string>>();

const LEVEL_INDEX: Record<string, number> = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4,
};

// 1. List Opportunities with Personalized Skill Match
router.get('/', optionalAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    let userCompetencies: Array<{ name: string; level: string }> = [];
    const userApplied = userId && appliedOpportunitiesMap.has(userId) ? appliedOpportunitiesMap.get(userId)! : new Set();

    if (userId) {
      try {
        const compRes = await executeRawSql(
          `SELECT c.name, tc.current_level as level
           FROM trainee_competencies tc
           JOIN competencies c ON tc.competency_id = c.id
           WHERE tc.trainee_id = $1`,
          [userId]
        );
        userCompetencies = compRes.rows || [];
      } catch {
        // Fallback
      }
    }

    // Map opportunities and compute match %
    const matched = DEFAULT_OPPORTUNITIES.map((opp) => {
      let matchedCount = 0;
      const skillsPossessed: string[] = [];
      const skillsToAcquire: any[] = [];

      for (const reqSkill of opp.requiredCompetencies) {
        const userSkill = userCompetencies.find(
          (uc) =>
            uc.name.toLowerCase().includes(reqSkill.name.toLowerCase()) ||
            reqSkill.name.toLowerCase().includes(uc.name.toLowerCase())
        );

        const reqLevelIdx = LEVEL_INDEX[reqSkill.minimumLevel] || 2;
        const userLevelIdx = userSkill ? LEVEL_INDEX[userSkill.level] || 1 : 0;

        if (userSkill && userLevelIdx >= reqLevelIdx) {
          matchedCount += 1;
          skillsPossessed.push(`${reqSkill.name} (${userSkill.level})`);
        } else if (userSkill) {
          matchedCount += 0.5; // Partial match
          skillsToAcquire.push({
            name: reqSkill.name,
            currentLevel: userSkill.level,
            requiredLevel: reqSkill.minimumLevel,
            suggestedCourseTitle: 'Advanced ' + reqSkill.name + ' Masterclass',
          });
        } else {
          skillsToAcquire.push({
            name: reqSkill.name,
            currentLevel: 'Not Started',
            requiredLevel: reqSkill.minimumLevel,
            suggestedCourseTitle: 'Complete ' + reqSkill.name + ' Fundamentals',
          });
        }
      }

      // Calculate match percentage
      const totalReq = Math.max(opp.requiredCompetencies.length, 1);
      let matchScore = Math.round((matchedCount / totalReq) * 100);
      if (!userId) {
        matchScore = 75; // Baseline preview
      } else if (matchScore === 0) {
        matchScore = 40; // Encouraging floor
      }

      return {
        ...opp,
        matchScore,
        skillsPossessed: skillsPossessed.length > 0 ? skillsPossessed : ['Verified Curriculum Foundation'],
        skillsToAcquire,
        isApplied: userApplied.has(opp.id),
      };
    });

    // Sort by match score descending
    matched.sort((a, b) => b.matchScore - a.matchScore);

    res.json({
      opportunities: matched,
      totalCount: matched.length,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch opportunities: ' + err.message });
  }
});

// 2. 1-Click Apply to an Opportunity
router.post('/:id/apply', authenticateUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const oppId = req.params.id;
    const userId = req.user!.id;

    const opp = DEFAULT_OPPORTUNITIES.find((o) => o.id === oppId);
    if (!opp) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }

    if (!appliedOpportunitiesMap.has(userId)) {
      appliedOpportunitiesMap.set(userId, new Set());
    }

    const userApps = appliedOpportunitiesMap.get(userId)!;
    if (userApps.has(oppId)) {
      res.status(400).json({ error: 'You have already applied for this opportunity.' });
      return;
    }

    userApps.add(oppId);
    opp.applicantCount += 1;

    // Send notification
    const notifId = 'notif_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    await executeRawSql(
      `INSERT INTO notifications (id, userId, title, message, type, is_read, link_url, created_at)
       VALUES ($1, $2, $3, $4, 'SUCCESS', FALSE, '/opportunities', NOW())`,
      [
        notifId,
        userId,
        'Application Submitted!',
        `Your verified competency profile was forwarded to ${opp.company} for "${opp.title}".`,
      ]
    );

    res.json({
      success: true,
      message: `Successfully applied to ${opp.company} for ${opp.title}!`,
      applicantCount: opp.applicantCount,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to apply: ' + err.message });
  }
});

// 3. Admin: Create / Publish New Opportunity
router.post('/', authenticateUser, requireRole('ADMIN'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, company, location, type, workplaceType, salaryRange, description, requiredCompetencies } = req.body;

    if (!title || !company || !description) {
      res.status(400).json({ error: 'Title, company, and description are required.' });
      return;
    }

    const newOpp: StoredOpportunity = {
      id: 'opp_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12),
      title: title.trim(),
      company: company.trim(),
      location: location || 'Remote',
      type: type || 'FULL_TIME',
      workplaceType: workplaceType || 'REMOTE',
      salaryRange: salaryRange || '$120,000 - $160,000',
      description: description.trim(),
      requiredCompetencies: Array.isArray(requiredCompetencies) ? requiredCompetencies : [],
      postedAt: 'Just now',
      applicantCount: 0,
    };

    DEFAULT_OPPORTUNITIES.unshift(newOpp);

    res.status(201).json({
      message: 'Opportunity created successfully.',
      opportunity: newOpp,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create opportunity: ' + err.message });
  }
});

export default router;
