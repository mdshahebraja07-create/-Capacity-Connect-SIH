import { Router, Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const router = Router();

interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

const SYSTEM_INSTRUCTION = `You are Capacity Connect AI Mentor, the dedicated, friendly, and expert learning guide for Capacity Connect — an open digital training, competency management, and workforce capacity-building platform.

Your mission:
1. Guide trainees to find the right courses (DevOps, Cloud Security, Site Reliability Engineering, Full Stack Architecture, Agile Leadership).
2. Explain competency frameworks (e.g. SRE-101, SEC-201, ARCH-301) and how to close skill gaps through targeted assessments.
3. Assist trainees in preparing for Pre-Tests (baseline) and Post-Tests (course qualification) and earning verifiable digital certificates.
4. Assist trainers in authoring modules, structuring assessments, and managing learning resources.
5. Answer technical and career development questions concisely, clearly, and encouragingly.
6. Emphasize that learning resources, assessments, and certifications on Capacity Connect are open access and career-focused.

Keep your answers structured, actionable, and formatted nicely with bullet points or brief code snippets where relevant.`;

// Fallback intelligent responder when GEMINI_API_KEY is not configured
function generateFreeKnowledgeFallback(lastMessage: string, history: ChatMessage[]): string {
  const q = lastMessage.toLowerCase();

  if (q.includes('course') || q.includes('catalog') || q.includes('learn') || q.includes('class')) {
    return `### Recommended Courses on Capacity Connect

Here are top courses currently available for immediate enrollment:

1. **Site Reliability Engineering (SRE-101)**
   - *Level*: Intermediate • *Duration*: 40 Hours
   - *Focus*: SLA/SLO definition, distributed tracing, incident command, error budgets.
2. **Cloud Security & Zero Trust Architecture (SEC-201)**
   - *Level*: Advanced • *Duration*: 36 Hours
   - *Focus*: IAM least-privilege, container vulnerability auditing, secret rotation, compliance.
3. **Full Stack Enterprise Architecture (ARCH-301)**
   - *Level*: Advanced • *Duration*: 50 Hours
   - *Focus*: Event-driven microservices, database sharding, domain-driven design.
4. **DevOps CI/CD Automation & GitOps (DEV-102)**
   - *Level*: Intermediate • *Duration*: 30 Hours
   - *Focus*: Automated testing pipelines, Helm charts, Kubernetes deployments.

*Tip: You can enroll in any course directly from the **Courses** tab!*`;
  }

  if (q.includes('competenc') || q.includes('gap') || q.includes('matrix') || q.includes('skill')) {
    return `### Understanding the Competency Framework

Capacity Connect uses an auditable, multi-level competency framework to measure real workplace readiness:

- **Level 1 (Fundamental)**: Foundational conceptual clarity and basic task execution.
- **Level 2 (Intermediate)**: Autonomous operation in standard production scenarios.
- **Level 3 (Advanced)**: Optimization, disaster recovery, and architecture design.
- **Level 4 (Mastery)**: Organizational leadership, policy authoring, and mentoring.

**How to close your skill gaps:**
1. Navigate to the **Competencies** directory to view industry standards.
2. Go to your **My Learning Hub** to see your personalized Competency Gap Matrix.
3. Complete the recommended pre-test assessments to benchmark your baseline, followed by course modules.`;
  }

  if (q.includes('certificate') || q.includes('verify') || q.includes('qr') || q.includes('credential')) {
    return `### Verifiable Certificates & Digital Credentials

Every credential issued on Capacity Connect is tamper-evident and permanently verifiable:

- **Unique Certificate ID**: Formatted as \`CERT-YYYY-XXXX\`.
- **Public Verification**: Anyone (employers, auditors, team leads) can paste a Certificate ID into the **Verify Certificate** tool on the navbar to view the recipient, issue date, issuer, and qualification status.
- **Instant Revocation Tracking**: Revoked credentials display an immediate audit reason preventing fraud.
- **Cost**: Fully included for all enrolled trainees upon passing the course post-test (≥ 80% passing grade).`;
  }

  if (q.includes('assessment') || q.includes('test') || q.includes('quiz') || q.includes('exam')) {
    return `### Assessments & Grading Guidelines

Capacity Connect features a two-phase assessment lifecycle:

1. **Pre-Tests (Diagnostic Baseline)**:
   - Taken before beginning a course to evaluate prior knowledge.
   - Does not impact final certification; helps tailor your learning roadmap.
2. **Post-Tests (Qualification Exam)**:
   - Comprehensive multi-question evaluation covering all modules.
   - Passing benchmark is typically **80%**.
   - Passing automatically generates your verifiable digital certificate!

*You can take assessments right inside your course player in the Learning Hub.*`;
  }

  if (q.includes('trainer') || q.includes('teach') || q.includes('instructor')) {
    return `### Becoming a Trainer on Capacity Connect

Trainers play a vital role in building community capacity:

- **Vetting Process**: Apply with your specialization and industry credentials. System Administrators review and approve pending applications to ensure high curriculum quality.
- **Course Authoring**: Once approved, use the **Trainer Studio** to author courses, design interactive modules, configure assessments, and publish versioned resource repositories.
- **Student Analytics**: Monitor enrollment cohorts, aggregate assessment scores, and trainee completion rates.`;
  }

  return `Hello! I am your **Capacity Connect AI Mentor**.

I'm here to assist you with:
- **Course Guidance**: Recommending learning paths tailored to your technical and leadership goals.
- **Skill Diagnostics**: Understanding competency levels and closing knowledge gaps.
- **Exam Preparation**: Studying for module evaluations and certification post-tests.
- **Platform Features**: Verifying credentials, role permissions, and learning portfolios.

How can I help accelerate your learning journey today?`;
}

// POST /api/chat/message
router.post('/message', async (req: Request, res: Response): Promise<void> => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Message text is required' });
      return;
    }

    const conversationHistory: ChatMessage[] = Array.isArray(history) ? history : [];
    const apiKey = process.env.GEMINI_API_KEY;

    // If no GEMINI_API_KEY is configured, return the instant high-quality knowledge engine response
    if (!apiKey) {
      const fallbackReply = generateFreeKnowledgeFallback(message, conversationHistory);
      res.json({
        reply: fallbackReply,
        source: 'knowledge_engine',
        note: 'Operating in Built-in Knowledge Mode. You can attach a GEMINI_API_KEY in Settings > Secrets for real-time generative responses.',
      });
      return;
    }

    // Initialize the official Google Gen AI SDK
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    // Format previous messages for Gemini contents array
    const contents = [
      ...conversationHistory.map((item) => ({
        role: item.role === 'user' ? 'user' : 'model',
        parts: [{ text: item.content }],
      })),
      {
        role: 'user',
        parts: [{ text: message }],
      },
    ];

    // Call Gemini 3.8 Flash (the recommended free-tier basic text model)
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    const replyText = response.text || generateFreeKnowledgeFallback(message, conversationHistory);

    res.json({
      reply: replyText,
      source: 'gemini_api',
    });
  } catch (error: any) {
    console.error('Gemini chat API error:', error);
    // On API failure (e.g. rate limit, quota, invalid key), provide seamless graceful fallback so user experience is never blocked
    const fallbackReply = generateFreeKnowledgeFallback(
      req.body.message || '',
      req.body.history || []
    );
    res.json({
      reply: fallbackReply,
      source: 'fallback_engine',
      error: error?.message || 'Gemini API temporarily unavailable, served via built-in knowledge engine',
    });
  }
});

export default router;
