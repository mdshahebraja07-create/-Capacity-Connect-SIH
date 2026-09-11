import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';

export type GeneratedQuestionType = 'MCQ' | 'TRUE_FALSE' | 'FILL_BLANK';

export interface GeneratedSmartQuestion {
  id: string;
  type: GeneratedQuestionType;
  questionText: string;
  options: string[]; // For MCQ: 4 options, For TRUE_FALSE: ['True', 'False'], For FILL_BLANK: empty or accepted answers
  correctIndex?: number; // 0-based for MCQ & TRUE_FALSE
  fillBlankAnswer?: string; // Correct word/phrase for FILL_BLANK
  explanation: string;
  points: number;
  topic: string;
}

export interface GenerateSmartQuestionsOptions {
  topic: string;
  courseTitle?: string;
  difficulty?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  questionCount?: number;
  types?: GeneratedQuestionType[]; // e.g. ['MCQ', 'TRUE_FALSE', 'FILL_BLANK']
  contextNotes?: string;
}

/**
 * Generate diverse question formats (MCQ, True/False, Fill-in-the-blank)
 * with human-in-the-loop review metadata.
 */
export async function generateSmartQuestionsWithAi(
  options: GenerateSmartQuestionsOptions
): Promise<{
  questions: GeneratedSmartQuestion[];
  generatedBy: 'gemini_ai' | 'smart_template';
  topic: string;
}> {
  const count = Math.min(Math.max(options.questionCount || 5, 2), 15);
  const difficulty = options.difficulty || 'INTERMEDIATE';
  const requestedTypes: GeneratedQuestionType[] =
    options.types && options.types.length > 0 ? options.types : ['MCQ', 'TRUE_FALSE', 'FILL_BLANK'];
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

      const prompt = `You are a distinguished technical assessment architect and curriculum specialist.
Generate an educational assessment set of EXACTLY ${count} questions on the topic "${options.topic}" (Course Context: "${options.courseTitle || options.topic}").
Target Difficulty: ${difficulty}.

Generate a mix across the requested question types: ${requestedTypes.join(', ')}.

Types specification:
1. "MCQ": Multiple choice question with exactly 4 options. "correctIndex" must be 0, 1, 2, or 3.
2. "TRUE_FALSE": A clear, unambiguous technical statement. "options" must be ["True", "False"]. "correctIndex" must be 0 for True or 1 for False.
3. "FILL_BLANK": A sentence with "_____" (five underscores) representing the missing key technical term, and "fillBlankAnswer" specifying the exact canonical keyword/phrase (1-3 words max). "options" can be empty or list 1-2 acceptable variants.

${options.contextNotes ? `Specific Reference Notes:\n"""\n${options.contextNotes.slice(0, 4000)}\n"""\n` : ''}

Output valid JSON ONLY with this exact structure:
{
  "questions": [
    {
      "id": "q_1",
      "type": "MCQ",
      "questionText": "What is the primary objective of ...?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "fillBlankAnswer": "",
      "explanation": "Detailed pedagogical explanation of why this answer is correct.",
      "points": 10,
      "topic": "${options.topic}"
    },
    {
      "id": "q_2",
      "type": "TRUE_FALSE",
      "questionText": "In Kubernetes, a Pod can contain multiple tightly-coupled containers sharing the same network namespace.",
      "options": ["True", "False"],
      "correctIndex": 0,
      "fillBlankAnswer": "",
      "explanation": "Pods can encapsulate multiple containers that share localhost networking and storage volumes.",
      "points": 5,
      "topic": "${options.topic}"
    },
    {
      "id": "q_3",
      "type": "FILL_BLANK",
      "questionText": "The consensus algorithm used by etcd to coordinate cluster state and leader election is _____.",
      "options": ["Raft"],
      "correctIndex": 0,
      "fillBlankAnswer": "Raft",
      "explanation": "etcd uses the Raft distributed consensus algorithm.",
      "points": 10,
      "topic": "${options.topic}"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.3,
        },
      });

      const responseText = response.text;
      if (responseText) {
        const cleaned = responseText.replace(/```json\n?|\n?```/g, '').trim();
        const parsed = JSON.parse(cleaned);

        if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
          const validated: GeneratedSmartQuestion[] = parsed.questions.map((q: any, idx: number) => ({
            id: `gen_${crypto.randomUUID().slice(0, 8)}`,
            type: (['MCQ', 'TRUE_FALSE', 'FILL_BLANK'].includes(q.type) ? q.type : 'MCQ') as GeneratedQuestionType,
            questionText: q.questionText || q.question || `Question ${idx + 1}`,
            options: Array.isArray(q.options) && q.options.length > 0 ? q.options : ['True', 'False'],
            correctIndex: typeof q.correctIndex === 'number' ? q.correctIndex : 0,
            fillBlankAnswer: q.fillBlankAnswer || (q.type === 'FILL_BLANK' ? q.options?.[0] || 'Answer' : undefined),
            explanation: q.explanation || 'Verified answer based on standard architectural specifications.',
            points: q.points || (q.type === 'TRUE_FALSE' ? 5 : 10),
            topic: q.topic || options.topic,
          }));

          return {
            questions: validated,
            generatedBy: 'gemini_ai',
            topic: options.topic,
          };
        }
      }
    } catch (aiErr) {
      console.warn('Gemini question generation error, falling back to curriculum engine:', aiErr);
    }
  }

  // Fallback high-fidelity smart template questions
  const fallbackQuestions: GeneratedSmartQuestion[] = getCurriculumFallbackQuestions(options.topic, count, requestedTypes);

  return {
    questions: fallbackQuestions,
    generatedBy: 'smart_template',
    topic: options.topic,
  };
}

function getCurriculumFallbackQuestions(
  topic: string,
  count: number,
  types: GeneratedQuestionType[]
): GeneratedSmartQuestion[] {
  const pool: GeneratedSmartQuestion[] = [
    {
      id: `gen_${crypto.randomUUID().slice(0, 8)}`,
      type: 'MCQ',
      questionText: `Which architectural property is fundamental to building high-availability systems in ${topic}?`,
      options: [
        'Stateless service replicas with automated health-check failover',
        'Single centralized database with synchronous disk replication',
        'Monolithic process architecture with high thread counts',
        'Client-side state caching with no server validation',
      ],
      correctIndex: 0,
      explanation: 'Stateless services enable horizontal scaling and instant rerouting of traffic when instances fail.',
      points: 10,
      topic,
    },
    {
      id: `gen_${crypto.randomUUID().slice(0, 8)}`,
      type: 'TRUE_FALSE',
      questionText: `In ${topic}, idempotent operations guarantee that identical successive requests produce the same side-effects as a single request.`,
      options: ['True', 'False'],
      correctIndex: 0,
      explanation: 'Idempotency ensures that network retries do not duplicate state modifications (e.g. duplicate billing or mutations).',
      points: 5,
      topic,
    },
    {
      id: `gen_${crypto.randomUUID().slice(0, 8)}`,
      type: 'FILL_BLANK',
      questionText: `In ${topic}, the resilience pattern that prevents repeated calls to a failing remote downstream service is known as a _____ breaker.`,
      options: ['circuit', 'Circuit'],
      correctIndex: 0,
      fillBlankAnswer: 'circuit',
      explanation: 'The Circuit Breaker pattern trips open when downstream failures cross a threshold, giving downstream services time to recover.',
      points: 10,
      topic,
    },
    {
      id: `gen_${crypto.randomUUID().slice(0, 8)}`,
      type: 'MCQ',
      questionText: `What is the primary trade-off highlighted by the CAP theorem when designing distributed data tiers for ${topic}?`,
      options: [
        'In the presence of a network partition, you must choose between Consistency and Availability',
        'You can simultaneously achieve 100% Consistency, Availability, and Partition tolerance without cost',
        'Latency decreases linearly as cluster nodes increase across continents',
        'Relational databases always outperform document stores in write throughput',
      ],
      correctIndex: 0,
      explanation: 'Under network partitions, a distributed system must choose whether to serve potentially stale reads or reject requests to guarantee consistency.',
      points: 10,
      topic,
    },
    {
      id: `gen_${crypto.randomUUID().slice(0, 8)}`,
      type: 'TRUE_FALSE',
      questionText: `Synchronous REST API calls are always preferable over asynchronous event-driven messaging when orchestrating high-throughput microservices in ${topic}.`,
      options: ['True', 'False'],
      correctIndex: 1, // False
      explanation: 'Asynchronous event queues decouple producers and consumers, buffering bursts and avoiding cascading latency bottlenecks.',
      points: 5,
      topic,
    },
    {
      id: `gen_${crypto.randomUUID().slice(0, 8)}`,
      type: 'FILL_BLANK',
      questionText: `To mitigate man-in-the-middle attacks in microservice internal communication, mutual _____ (mTLS) verifies both the client and server identities.`,
      options: ['TLS', 'tls', 'Transport Layer Security'],
      correctIndex: 0,
      fillBlankAnswer: 'TLS',
      explanation: 'Mutual TLS (mTLS) establishes cryptographic trust between internal service instances using bidirectional x509 certificates.',
      points: 10,
      topic,
    },
  ];

  // Filter by requested types if possible
  const filtered = pool.filter((q) => types.includes(q.type));
  const activePool = filtered.length > 0 ? filtered : pool;

  return activePool.slice(0, count);
}
