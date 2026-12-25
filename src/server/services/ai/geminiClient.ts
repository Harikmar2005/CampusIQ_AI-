import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { getEnvConfig } from '../../config/env.ts';

let sharedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const { geminiApiKey } = getEnvConfig();
  if (!geminiApiKey || geminiApiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!sharedClient) {
    sharedClient = new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return sharedClient;
}

export const TutorResponseSchema = z.object({
  hint: z.string().min(1),
  conceptSummary: z.string().min(1),
  nextPracticeStep: z.string().min(1),
  containsDirectAnswer: z.boolean(),
});

export type TutorResponse = z.infer<typeof TutorResponseSchema>;

export const ConceptExplanationSchema = z.object({
  overview: z.string().min(1),
  intuition: z.string().min(1),
  commonPitfalls: z.array(z.string().min(1)).min(1),
  workedMiniExample: z.string().min(1),
});

export const GeneratedPracticeQuestionSchema = z.object({
  prompt: z.string().min(10),
  options: z
    .array(
      z.object({
        label: z.enum(['A', 'B', 'C', 'D']),
        optionText: z.string().min(1),
        isCorrect: z.boolean(),
      }),
    )
    .length(4),
  explanation: z.string().min(10),
});

export const WrongAnswerExplanationSchema = z.object({
  whyChosenOptionIsIncorrect: z.string().min(1),
  conceptualCorrection: z.string().min(1),
  stepByStepWalkthrough: z.string().min(1),
  preventionTip: z.string().min(1),
});

export const RevisionRecommendationSchema = z.object({
  priorityTopics: z.array(z.string().min(1)).min(1),
  reasoning: z.string().min(1),
  actionPlan: z.array(z.string().min(1)).min(1),
});

export const LearningScheduleSchema = z.object({
  planTitle: z.string().min(3),
  strategySummary: z.string().min(10),
  tasks: z
    .array(
      z.object({
        weekNumber: z.number().int().min(1).max(4),
        domain: z.enum(['QUANTITATIVE', 'LOGICAL', 'VERBAL', 'DATA_INTERPRETATION', 'CODING']),
        title: z.string().min(3),
        description: z.string().min(5),
      }),
    )
    .min(3)
    .max(8),
});

export async function generateStructuredTutorHint(params: {
  topic: string;
  questionPrompt: string;
  studentAttemptSummary: string;
  hintLevel?: number;
}): Promise<
  | { configured: true; promptVersion: string; model: string; data: TutorResponse }
  | { configured: false; message: string }
> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      configured: false,
      message:
        'Gemini AI service is not configured. Add GEMINI_API_KEY in Settings > Secrets to enable AI tutoring.',
    };
  }

  const promptVersion = 'tutor-v1.1';
  const model = 'gemini-4-hydrogen';

  const interaction = await ai.interactions.create({
    model,
    system_instruction:
      'You are PlacePrep AI Tutor. Provide a progressive hint calibrated to hintLevel (1 = gentle nudge, 2 = structural method, 3 = near-complete setup) without revealing the final answer directly.',
    input: `Topic: ${params.topic}\nHint level: ${params.hintLevel ?? 1}\nProblem: ${params.questionPrompt}\nStudent context: ${params.studentAttemptSummary}`,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          hint: { type: 'string' },
          conceptSummary: { type: 'string' },
          nextPracticeStep: { type: 'string' },
          containsDirectAnswer: { type: 'boolean' },
        },
        required: ['hint', 'conceptSummary', 'nextPracticeStep', 'containsDirectAnswer'],
      },
    },
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('Gemini API returned an empty structured response.');
  }

  const parsed = TutorResponseSchema.parse(JSON.parse(rawText));
  return { configured: true, promptVersion, model, data: parsed };
}

export type ConceptTutorAction =
  | 'EXPLAIN_SIMPLE'
  | 'ANOTHER_EXAMPLE'
  | 'CALCULATION_AGAIN'
  | 'WHY_FORMULA'
  | 'ANOTHER_METHOD'
  | 'EASIER_QUESTION'
  | 'SIMILAR_QUESTION';

const TUTOR_ACTION_INSTRUCTIONS: Record<ConceptTutorAction, string> = {
  EXPLAIN_SIMPLE:
    'Rewrite the concept in calm, everyday, beginner-friendly language with zero skipped steps and no jargon assumptions.',
  ANOTHER_EXAMPLE:
    'Give one fresh, simple, step-by-step worked example different from the snippet provided. Verify every calculation carefully.',
  CALCULATION_AGAIN:
    'Break down every single arithmetic or algebraic step one line at a time, explaining why each operation is done.',
  WHY_FORMULA:
    'Explain intuitively why the formula works, what each symbol means, when to use it, and one situation where NOT to use it.',
  ANOTHER_METHOD:
    'Show an alternative way to solve the same problem (e.g., traditional vs. shortcut vs. mental check) and explain when each method is best.',
  EASIER_QUESTION:
    'Give one easier warm-up practice question (WITHOUT giving away the final answer in overview or intuition — place only gentle setup guidance in workedMiniExample as a first-step hint).',
  SIMILAR_QUESTION:
    'Give one similar practice question at the same level for independent practice (WITHOUT revealing the final answer — provide only a starting clue in workedMiniExample).',
};

export async function explainAptitudeConceptWithGemini(params: {
  topicName: string;
  subjectName: string;
  specificQuestion: string;
  actionType?: ConceptTutorAction;
  sectionTitle?: string;
  lessonContext?: string;
}) {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      configured: false as const,
      message: 'Gemini AI service is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  const model = 'gemini-4-hydrogen';
  const promptVersion = 'concept-explainer-v1.1';
  const actionRule = params.actionType ? TUTOR_ACTION_INSTRUCTIONS[params.actionType] : '';

  const contextBlock = [
    params.sectionTitle ? `Current lesson section: ${params.sectionTitle}` : '',
    params.lessonContext ? `Lesson excerpt:\n${params.lessonContext.slice(0, 1800)}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const interaction = await ai.interactions.create({
    model,
    system_instruction: [
      'You are CampusIQ AI Tutor, a patient, encouraging college-placement aptitude instructor.',
      'Teach clearly from first principles for students who may be seeing this topic for the first time.',
      'Verify every arithmetic calculation carefully. Keep tone respectful and academic (never childish).',
      'Never present AI-generated practice questions as official verified exam items.',
      actionRule,
    ]
      .filter(Boolean)
      .join(' '),
    input: [
      `Subject: ${params.subjectName}`,
      `Topic: ${params.topicName}`,
      params.actionType ? `Requested action: ${params.actionType}` : '',
      contextBlock,
      `Student request: ${params.specificQuestion}`,
    ]
      .filter(Boolean)
      .join('\n\n'),
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          overview: { type: 'string' },
          intuition: { type: 'string' },
          commonPitfalls: { type: 'array', items: { type: 'string' } },
          workedMiniExample: { type: 'string' },
        },
        required: ['overview', 'intuition', 'commonPitfalls', 'workedMiniExample'],
      },
    },
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) throw new Error('Gemini API returned an empty concept explanation.');

  return {
    configured: true as const,
    model,
    promptVersion,
    actionType: params.actionType ?? null,
    data: ConceptExplanationSchema.parse(JSON.parse(rawText)),
  };
}

export async function generatePracticeQuestionWithGemini(params: {
  topicName: string;
  subjectName: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
}) {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      configured: false as const,
      message: 'Gemini AI service is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  const model = 'gemini-4-hydrogen';
  const promptVersion = 'question-gen-v1.0';

  const interaction = await ai.interactions.create({
    model,
    system_instruction:
      'Generate one realistic college placement MCQ for the given aptitude topic and difficulty. Ensure exactly 4 options labeled A, B, C, D and exactly ONE option with isCorrect=true, plus a step-by-step mathematical or logical verification in explanation.',
    input: `Subject: ${params.subjectName}\nTopic: ${params.topicName}\nDifficulty: ${params.difficulty}`,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          prompt: { type: 'string' },
          options: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                optionText: { type: 'string' },
                isCorrect: { type: 'boolean' },
              },
              required: ['label', 'optionText', 'isCorrect'],
            },
          },
          explanation: { type: 'string' },
        },
        required: ['prompt', 'options', 'explanation'],
      },
    },
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) throw new Error('Gemini API returned an empty generated question.');

  const parsed = GeneratedPracticeQuestionSchema.parse(JSON.parse(rawText));
  const correctCount = parsed.options.filter((o) => o.isCorrect).length;
  if (correctCount !== 1) {
    throw new Error('Generated question failed answer-key validation (must have exactly 1 correct option).');
  }

  return {
    configured: true as const,
    model,
    promptVersion,
    data: parsed,
  };
}

export async function explainWrongAnswerWithGemini(params: {
  topicName: string;
  questionPrompt: string;
  chosenOptionText: string;
  correctOptionText: string;
  officialExplanation: string;
}) {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      configured: false as const,
      message: 'Gemini AI service is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  const model = 'gemini-4-hydrogen';
  const promptVersion = 'wrong-answer-v1.0';

  const interaction = await ai.interactions.create({
    model,
    system_instruction:
      'Diagnose why the student selected the incorrect option and explain the exact reasoning path to the verified correct answer.',
    input: `Topic: ${params.topicName}\nQuestion: ${params.questionPrompt}\nStudent selected: ${params.chosenOptionText}\nVerified correct answer: ${params.correctOptionText}\nOfficial note: ${params.officialExplanation}`,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          whyChosenOptionIsIncorrect: { type: 'string' },
          conceptualCorrection: { type: 'string' },
          stepByStepWalkthrough: { type: 'string' },
          preventionTip: { type: 'string' },
        },
        required: [
          'whyChosenOptionIsIncorrect',
          'conceptualCorrection',
          'stepByStepWalkthrough',
          'preventionTip',
        ],
      },
    },
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) throw new Error('Gemini API returned an empty explanation.');

  return {
    configured: true as const,
    model,
    promptVersion,
    data: WrongAnswerExplanationSchema.parse(JSON.parse(rawText)),
  };
}

export async function recommendRevisionWithGemini(params: {
  weakTopics: Array<{ topicName: string; accuracyPercent: number }>;
  unresolvedWrongCount: number;
  targetRole: string;
}) {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      configured: false as const,
      message: 'Gemini AI service is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  const model = 'gemini-4-hydrogen';
  const promptVersion = 'revision-rec-v1.0';

  const interaction = await ai.interactions.create({
    model,
    system_instruction:
      'Use ONLY the supplied student performance metrics to recommend prioritized revision topics and concrete study actions. Never invent metrics.',
    input: `Target role: ${params.targetRole}\nUnresolved wrong answers: ${params.unresolvedWrongCount}\nWeak topics: ${JSON.stringify(params.weakTopics)}`,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          priorityTopics: { type: 'array', items: { type: 'string' } },
          reasoning: { type: 'string' },
          actionPlan: { type: 'array', items: { type: 'string' } },
        },
        required: ['priorityTopics', 'reasoning', 'actionPlan'],
      },
    },
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) throw new Error('Gemini API returned empty revision recommendations.');

  return {
    configured: true as const,
    model,
    promptVersion,
    data: RevisionRecommendationSchema.parse(JSON.parse(rawText)),
  };
}

export async function generateLearningScheduleWithGemini(params: {
  targetRole: string;
  weeklyHours: number;
  weakTopics: string[];
}) {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      configured: false as const,
      message: 'Gemini AI service is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  const model = 'gemini-4-hydrogen';
  const promptVersion = 'learning-schedule-v1.0';

  const interaction = await ai.interactions.create({
    model,
    system_instruction:
      'Create a structured multi-week aptitude & coding preparation schedule based strictly on the student target role, weekly hours, and weak topics.',
    input: `Target role: ${params.targetRole}\nWeekly study hours: ${params.weeklyHours}\nFocus weak topics: ${params.weakTopics.join(', ') || 'Foundational Quantitative, Logical, Verbal'}`,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          planTitle: { type: 'string' },
          strategySummary: { type: 'string' },
          tasks: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                weekNumber: { type: 'integer' },
                domain: { type: 'string' },
                title: { type: 'string' },
                description: { type: 'string' },
              },
              required: ['weekNumber', 'domain', 'title', 'description'],
            },
          },
        },
        required: ['planTitle', 'strategySummary', 'tasks'],
      },
    },
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) throw new Error('Gemini API returned an empty schedule.');

  return {
    configured: true as const,
    model,
    promptVersion,
    data: LearningScheduleSchema.parse(JSON.parse(rawText)),
  };
}
