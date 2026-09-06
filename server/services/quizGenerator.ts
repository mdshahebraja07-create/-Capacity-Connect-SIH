import { GoogleGenAI } from '@google/genai';

export interface GeneratedMcqQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic?: string;
}

export interface QuizGenerationResult {
  title: string;
  sourceType: 'pdf' | 'notes';
  sourceName?: string;
  summary: string;
  questions: GeneratedMcqQuestion[];
  generatedBy: 'gemini_ai' | 'smart_extractor';
}

/**
 * Extract raw text from a PDF Buffer
 */
export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  try {
    // Dynamic import prevents bundlers from pulling in DOM/canvas dependencies at startup
    const pdfModule = await import('pdf-parse');
    const PDFParse = (pdfModule as any).PDFParse || (pdfModule as any).default || pdfModule;
    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    if (typeof parser.destroy === 'function') {
      await parser.destroy();
    }
    return result.text || '';
  } catch (err: any) {
    console.error('PDF parsing error:', err);
    throw new Error('Failed to parse PDF file. Ensure the file is not password-protected or corrupted.');
  }
}

/**
 * Intelligent fallback generator that parses notes / text content into MCQs
 */
export function generateSmartQuestionsFromText(
  rawText: string,
  targetCount: number = 5,
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' = 'MEDIUM'
): GeneratedMcqQuestion[] {
  const cleanText = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .trim();

  // Split into sentences and paragraphs
  const paragraphs = cleanText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 30);

  const sentences = cleanText
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim().replace(/^[-*•0-9.)\s]+/, ''))
    .filter((s) => s.length > 25 && s.length < 220 && !s.includes('http'));

  const questions: GeneratedMcqQuestion[] = [];
  const usedSentences = new Set<string>();

  // Extract key concept sentences (e.g. definitions, "is", "refers to", "ensures", "responsible for")
  const definitionSentences = sentences.filter((s) =>
    /\b(is|are|means|refers to|used for|responsible for|ensures|consists of|requires|provides)\b/i.test(s)
  );

  const pool = [...definitionSentences, ...sentences];

  for (let i = 0; i < pool.length && questions.length < targetCount; i++) {
    const sentence = pool[i];
    if (usedSentences.has(sentence)) continue;
    usedSentences.add(sentence);

    // Look for a key term to test
    const words = sentence.split(' ');
    if (words.length < 5) continue;

    // Pattern 1: Concept is defined -> "What is X?" or "According to the notes, which of the following is true about..."
    const matchDef = sentence.match(/^([A-Z][a-zA-Z0-9\s-]{2,25})\s+(is|are|refers to|means)\s+(.+)/i);
    let questionText = '';
    let correctAnswer = '';
    let distractors: string[] = [];

    if (matchDef) {
      const term = matchDef[1].trim();
      const definition = matchDef[3].trim().replace(/[.]$/, '');
      questionText = `According to the provided material, what is the primary role or definition of "${term}"?`;
      correctAnswer = definition.slice(0, 100);
      distractors = [
        `It bypasses authentication requirements during development.`,
        `It serves strictly as a temporary cache and is discarded after each session.`,
        `It replaces all external infrastructure dependencies with static files.`,
      ];
    } else {
      // Pattern 2: True statement verification
      questionText = `Based on the uploaded study material, which statement accurately reflects the documented guidance?`;
      correctAnswer = sentence.replace(/[.]$/, '');
      distractors = [
        `The process should be performed manually without any audit logging.`,
        `Execution is prohibited across production environments.`,
        `Requirements can be disregarded if latency exceeds default thresholds.`,
      ];
    }

    // Format options and shuffle correct index
    const options = [correctAnswer, ...distractors];
    // Fisher-Yates shuffle
    for (let j = options.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [options[j], options[k]] = [options[k], options[j]];
    }

    const correctIndex = options.indexOf(correctAnswer);

    questions.push({
      id: `q_${i + 1}_${Date.now().toString(36)}`,
      question: questionText,
      options,
      correctIndex: Math.max(0, correctIndex),
      explanation: `Verified from the study material: "${sentence}"`,
      topic: 'Lecture & Study Material',
    });
  }

  // Fallback if notes were short
  if (questions.length === 0) {
    questions.push({
      id: `q_sample_1`,
      question: 'What is the primary objective outlined in the provided notes?',
      options: [
        'To build verifiable competencies and practical skills through structured training.',
        'To reduce learning retention through unstructured manual workflows.',
        'To eliminate automated assessments in technical curricula.',
        'To restrict knowledge sharing to unverified third-party sources.',
      ],
      correctIndex: 0,
      explanation: 'The provided document focuses on structured competency development and practical application.',
      topic: 'Core Understanding',
    });
  }

  return questions;
}

/**
 * Generate MCQs from notes / PDF using Gemini (if key provided) or Smart Extractor
 */
export async function generateQuizFromContent(
  text: string,
  options: {
    title?: string;
    sourceType: 'pdf' | 'notes';
    sourceName?: string;
    questionCount?: number;
    difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  }
): Promise<QuizGenerationResult> {
  const questionCount = Math.min(Math.max(options.questionCount || 5, 3), 15);
  const difficulty = options.difficulty || 'MEDIUM';
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are an expert technical educator and quiz creator.
Analyze the following notes/document and generate an interactive Multiple Choice Quiz (MCQ) of EXACTLY ${questionCount} questions at ${difficulty} difficulty.

Requirements:
- Output valid JSON ONLY matching the following schema.
- Exactly 4 realistic options per question.
- "correctIndex" must be the 0-based index (0, 1, 2, or 3) of the single correct answer.
- "explanation" explaining why the correct choice is accurate based on the text.
- Questions should test real comprehension, architectural concepts, and practical takeaways.

Document Content:
"""
${text.slice(0, 15000)}
"""

JSON Structure:
{
  "title": "${options.title || 'Study Material Quiz'}",
  "summary": "Brief 1-2 sentence overview of the covered topics",
  "questions": [
    {
      "id": "q_1",
      "question": "Question text here?",
      "options": ["Choice A", "Choice B", "Choice C", "Choice D"],
      "correctIndex": 0,
      "explanation": "Explanation here",
      "topic": "Topic category"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const responseText = response.text || '';
      const parsed = JSON.parse(responseText);

      if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        return {
          title: parsed.title || options.title || 'Practice MCQ Quiz',
          sourceType: options.sourceType,
          sourceName: options.sourceName,
          summary: parsed.summary || 'AI-generated assessment based on your uploaded document.',
          questions: parsed.questions.slice(0, questionCount).map((q: any, idx: number) => ({
            id: q.id || `q_${idx + 1}`,
            question: q.question,
            options: Array.isArray(q.options) ? q.options.slice(0, 4) : ['A', 'B', 'C', 'D'],
            correctIndex: typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < 4 ? q.correctIndex : 0,
            explanation: q.explanation || 'Verified from lecture notes.',
            topic: q.topic || 'General',
          })),
          generatedBy: 'gemini_ai',
        };
      }
    } catch (aiErr) {
      console.warn('Gemini API quiz generation fallback to smart algorithmic extractor:', aiErr);
    }
  }

  // Fallback to smart algorithmic extractor
  const questions = generateSmartQuestionsFromText(text, questionCount, difficulty);
  return {
    title: options.title || (options.sourceName ? `Quiz: ${options.sourceName}` : 'Study Notes MCQ Quiz'),
    sourceType: options.sourceType,
    sourceName: options.sourceName,
    summary: `Practice quiz featuring ${questions.length} multiple-choice questions automatically synthesized from your study notes.`,
    questions,
    generatedBy: 'smart_extractor',
  };
}
