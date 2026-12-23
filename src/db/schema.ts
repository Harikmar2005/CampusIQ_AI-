import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import type {
  QuestionVerificationStatus,
  QuestionVisualType,
  VisualDiagramSpec,
} from '../lib/visualDiagrams/types.ts';

// ============================================================================
// ENUMS
// ============================================================================

export const userRoleEnum = pgEnum('user_role', [
  'STUDENT',
  'TRAINER',
  'PLACEMENT_OFFICER',
  'SUPER_ADMIN',
]);

export const userStatusEnum = pgEnum('user_status', [
  'ACTIVE',
  'PENDING',
  'SUSPENDED',
]);

export const difficultyEnum = pgEnum('difficulty_level', [
  'EASY',
  'MEDIUM',
  'HARD',
]);

export const questionTypeEnum = pgEnum('question_type', [
  'MCQ_SINGLE',
  'MCQ_MULTI',
  'NUMERIC',
]);

export const assessmentTypeEnum = pgEnum('assessment_type', [
  'APTITUDE',
  'CODING',
  'TECHNICAL',
  'MOCK_TEST',
  'COMPANY_SPECIFIC',
]);

export const attemptStatusEnum = pgEnum('attempt_status', [
  'IN_PROGRESS',
  'SUBMITTED',
  'EVALUATED',
  'TIMED_OUT',
]);

export const codingLanguageEnum = pgEnum('coding_language', [
  'PYTHON',
  'C',
  'CPP',
  'JAVA',
  'JAVASCRIPT',
]);

export const submissionStatusEnum = pgEnum('submission_status', [
  'PENDING',
  'RUNNING',
  'ACCEPTED',
  'WRONG_ANSWER',
  'TIME_LIMIT_EXCEEDED',
  'COMPILATION_ERROR',
  'RUNTIME_ERROR',
  'ADAPTER_UNCONFIGURED',
]);

export const driveStatusEnum = pgEnum('drive_status', [
  'DRAFT',
  'OPEN',
  'SHORTLISTING',
  'COMPLETED',
  'CANCELLED',
]);

export const applicationStatusEnum = pgEnum('application_status', [
  'APPLIED',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'OFFERED',
  'REJECTED',
  'WITHDRAWN',
]);

export const missionCategoryEnum = pgEnum('mission_category', [
  'LEARN',
  'PRACTICE',
  'SPEED',
  'CODING',
  'REVISION',
  'MOCK_TEST',
  'WEEKLY_CHALLENGE',
]);

export const missionStatusEnum = pgEnum('mission_status', [
  'PENDING',
  'IN_PROGRESS',
  'COMPLETED',
  'EXPIRED',
]);

export const masteryStatusEnum = pgEnum('mastery_status', [
  'NOT_STARTED',
  'IN_PROGRESS',
  'MASTERED',
]);

export const questionVisualTypeEnum = pgEnum('question_visual_type', [
  'NONE',
  'SVG_GENERATOR',
  'IMAGE_ASSET',
]);

export const questionVerificationStatusEnum = pgEnum('question_verification_status', [
  'DRAFT',
  'AUTO_VALIDATED',
  'TRAINER_REVIEWED',
  'PUBLISHED',
  'REJECTED',
]);

export const questionReportStatusEnum = pgEnum('question_report_status', [
  'OPEN',
  'REVIEWED',
  'RESOLVED',
  'DISMISSED',
]);

// ============================================================================
// 1. MULTI-TENANT CORE (COLLEGES, DEPARTMENTS, BATCHES, USERS)
// ============================================================================

export const colleges = pgTable(
  'colleges',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    code: text('code').notNull().unique(),
    domain: text('domain').notNull().unique(),
    city: text('city').notNull(),
    state: text('state').notNull(),
    tier: text('tier').notNull().default('STANDARD'),
    timezone: text('timezone').notNull().default('Asia/Kolkata'),
    isActive: boolean('is_active').notNull().default(true),
    aiDailyTokenLimit: integer('ai_daily_token_limit').notNull().default(250000),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_colleges_domain').on(t.domain)],
);

export const departments = pgTable(
  'departments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    code: text('code').notNull(),
    hodName: text('hod_name'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('uq_departments_college_code').on(t.collegeId, t.code),
    index('idx_departments_college').on(t.collegeId),
  ],
);

export const batches = pgTable(
  'batches',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    departmentId: uuid('department_id').references(() => departments.id, {
      onDelete: 'set null',
    }),
    name: text('name').notNull(),
    graduationYear: integer('graduation_year').notNull(),
    section: text('section'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('uq_batches_college_name').on(t.collegeId, t.name),
    index('idx_batches_college_year').on(t.collegeId, t.graduationYear),
  ],
);

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    firebaseUid: text('firebase_uid').notNull().unique(),
    collegeId: uuid('college_id').references(() => colleges.id, {
      onDelete: 'set null',
    }),
    email: text('email').notNull().unique(),
    fullName: text('full_name').notNull(),
    avatarUrl: text('avatar_url'),
    role: userRoleEnum('role').notNull().default('STUDENT'),
    status: userStatusEnum('status').notNull().default('ACTIVE'),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_users_college_role').on(t.collegeId, t.role),
    index('idx_users_email').on(t.email),
  ],
);

export const studentProfiles = pgTable(
  'student_profiles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: 'cascade' }),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    departmentId: uuid('department_id').references(() => departments.id, {
      onDelete: 'set null',
    }),
    batchId: uuid('batch_id').references(() => batches.id, {
      onDelete: 'set null',
    }),
    rollNumber: text('roll_number').notNull(),
    cgpa: numeric('cgpa', { precision: 4, scale: 2 }).default('0.00').notNull(),
    activeBacklogs: integer('active_backlogs').notNull().default(0),
    targetRole: text('target_role').default('Software Engineer'),
    skills: jsonb('skills').$type<string[]>().notNull().default([]),
    resumeGcsPath: text('resume_gcs_path'),
    readinessScore: integer('readiness_score').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('uq_student_college_roll').on(t.collegeId, t.rollNumber),
    index('idx_student_profiles_college_batch').on(t.collegeId, t.batchId),
  ],
);

export const trainers = pgTable(
  'trainers',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: 'cascade' }),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    specialization: text('specialization').notNull(),
    employeeCode: text('employee_code'),
    bio: text('bio'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_trainers_college').on(t.collegeId)],
);

export const trainerAssignments = pgTable(
  'trainer_assignments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    trainerId: uuid('trainer_id')
      .notNull()
      .references(() => trainers.id, { onDelete: 'cascade' }),
    batchId: uuid('batch_id')
      .notNull()
      .references(() => batches.id, { onDelete: 'cascade' }),
    subjectArea: text('subject_area').notNull(),
    scheduleSummary: text('schedule_summary'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('uq_trainer_batch_subject').on(t.trainerId, t.batchId, t.subjectArea),
    index('idx_trainer_assignments_college').on(t.collegeId),
  ],
);

// ============================================================================
// 2. QUESTION BANK & CODING PROBLEMS
// ============================================================================

export const aptitudeCategories = pgTable(
  'aptitude_categories',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id').references(() => colleges.id, {
      onDelete: 'cascade',
    }), // NULL means platform-wide global category managed by Super Admin
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    domain: text('domain').notNull(), // QUANTITATIVE | LOGICAL | VERBAL | TECHNICAL
    description: text('description'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_aptitude_categories_domain').on(t.domain),
    index('idx_aptitude_categories_college').on(t.collegeId),
  ],
);

export const questions = pgTable(
  'questions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id').references(() => colleges.id, {
      onDelete: 'cascade',
    }), // NULL = global bank, non-null = college-owned
    categoryId: uuid('category_id')
      .notNull()
      .references(() => aptitudeCategories.id, { onDelete: 'cascade' }),
    aptitudeTopicId: uuid('aptitude_topic_id').references((): AnyPgColumn => aptitudeTopics.id, {
      onDelete: 'set null',
    }),
    createdById: uuid('created_by_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    topic: text('topic').notNull(),
    subtopicTag: text('subtopic_tag'),
    difficulty: difficultyEnum('difficulty').notNull().default('MEDIUM'),
    questionType: questionTypeEnum('question_type').notNull().default('MCQ_SINGLE'),
    prompt: text('prompt').notNull(),
    explanation: text('explanation').notNull(),
    formulaUsed: text('formula_used'),
    shortcutTip: text('shortcut_tip'),
    source: text('source').notNull().default('CURRICULUM_BANK'),
    provenance: text('provenance').notNull().default('CampusIQ Aptitude Curriculum v2'),
    curriculumVersion: integer('curriculum_version').notNull().default(2),
    isAiGenerated: boolean('is_ai_generated').notNull().default(false),
    isVerified: boolean('is_verified').notNull().default(true),
    visualType: questionVisualTypeEnum('visual_type')
      .$type<QuestionVisualType>()
      .notNull()
      .default('NONE'),
    visualData: jsonb('visual_data').$type<VisualDiagramSpec | null>(),
    imageUrl: text('image_url'),
    imageAltText: text('image_alt_text'),
    visualVersion: integer('visual_version').notNull().default(1),
    sourceType: text('source_type').notNull().default('CURRICULUM_BANK'),
    verificationStatus: questionVerificationStatusEnum('verification_status')
      .$type<QuestionVerificationStatus>()
      .notNull()
      .default('PUBLISHED'),
    exerciseGroup: text('exercise_group'), // 'A' | 'B' | 'C' | 'D'
    numericAnswer: numeric('numeric_answer'),
    numericTolerance: numeric('numeric_tolerance'),
    unitLabel: text('unit_label'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_questions_college_category').on(t.collegeId, t.categoryId),
    index('idx_questions_topic_diff').on(t.topic, t.difficulty),
    index('idx_questions_aptitude_topic').on(t.aptitudeTopicId, t.difficulty),
    index('idx_questions_visual_status').on(t.visualType, t.verificationStatus),
  ],
);

export const questionOptions = pgTable(
  'question_options',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    questionId: uuid('question_id')
      .notNull()
      .references(() => questions.id, { onDelete: 'cascade' }),
    label: text('label').notNull(), // A, B, C, D
    optionText: text('option_text').notNull(),
    isCorrect: boolean('is_correct').notNull().default(false),
  },
  (t) => [index('idx_question_options_question').on(t.questionId)],
);

export const questionReports = pgTable(
  'question_reports',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    questionId: uuid('question_id')
      .notNull()
      .references(() => questions.id, { onDelete: 'cascade' }),
    reportedById: uuid('reported_by_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    reason: text('reason').notNull(),
    details: text('details'),
    status: questionReportStatusEnum('status').notNull().default('OPEN'),
    resolvedById: uuid('resolved_by_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    resolutionNote: text('resolution_note'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_question_reports_college_status').on(t.collegeId, t.status),
    index('idx_question_reports_question').on(t.questionId),
  ],
);

export const codingProblems = pgTable(
  'coding_problems',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id').references(() => colleges.id, {
      onDelete: 'cascade',
    }), // NULL = global platform problem
    title: text('title').notNull(),
    slug: text('slug').notNull().unique(),
    difficulty: difficultyEnum('difficulty').notNull().default('MEDIUM'),
    topics: jsonb('topics').$type<string[]>().notNull().default([]),
    statement: text('statement').notNull(),
    constraints: text('constraints').notNull(),
    sampleInput: text('sample_input').notNull(),
    sampleOutput: text('sample_output').notNull(),
    starterCode: jsonb('starter_code').$type<Record<string, string>>().notNull().default({}),
    timeLimitMs: integer('time_limit_ms').notNull().default(2000),
    memoryLimitKb: integer('memory_limit_kb').notNull().default(262144),
    isVerified: boolean('is_verified').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_coding_problems_college_diff').on(t.collegeId, t.difficulty),
  ],
);

export const testCases = pgTable(
  'test_cases',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    problemId: uuid('problem_id')
      .notNull()
      .references(() => codingProblems.id, { onDelete: 'cascade' }),
    inputData: text('input_data').notNull(),
    expectedOutput: text('expected_output').notNull(),
    isHidden: boolean('is_hidden').notNull().default(true),
    weight: integer('weight').notNull().default(1),
    orderIndex: integer('order_index').notNull().default(0),
  },
  (t) => [index('idx_test_cases_problem').on(t.problemId, t.isHidden)],
);

// ============================================================================
// 3. ASSESSMENTS, ATTEMPTS & SUBMISSIONS
// ============================================================================

export const assessments = pgTable(
  'assessments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    batchId: uuid('batch_id').references(() => batches.id, {
      onDelete: 'set null',
    }),
    createdById: uuid('created_by_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    title: text('title').notNull(),
    description: text('description'),
    assessmentType: assessmentTypeEnum('assessment_type').notNull().default('APTITUDE'),
    durationMinutes: integer('duration_minutes').notNull().default(45),
    totalMarks: integer('total_marks').notNull().default(100),
    passingPercentage: integer('passing_percentage').notNull().default(60),
    isPublished: boolean('is_published').notNull().default(false),
    startsAt: timestamp('starts_at', { withTimezone: true }),
    endsAt: timestamp('ends_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_assessments_college_batch').on(t.collegeId, t.batchId)],
);

export const assessmentQuestions = pgTable(
  'assessment_questions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    assessmentId: uuid('assessment_id')
      .notNull()
      .references(() => assessments.id, { onDelete: 'cascade' }),
    questionId: uuid('question_id').references(() => questions.id, {
      onDelete: 'cascade',
    }),
    codingProblemId: uuid('coding_problem_id').references(() => codingProblems.id, {
      onDelete: 'cascade',
    }),
    marks: integer('marks').notNull().default(1),
    orderIndex: integer('order_index').notNull().default(0),
  },
  (t) => [index('idx_assessment_questions_assessment').on(t.assessmentId)],
);

export const testAttempts = pgTable(
  'test_attempts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    assessmentId: uuid('assessment_id')
      .notNull()
      .references(() => assessments.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    status: attemptStatusEnum('status').notNull().default('IN_PROGRESS'),
    score: numeric('score', { precision: 6, scale: 2 }).default('0').notNull(),
    maxScore: numeric('max_score', { precision: 6, scale: 2 }).default('100').notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }).defaultNow().notNull(),
    submittedAt: timestamp('submitted_at', { withTimezone: true }),
  },
  (t) => [
    index('idx_test_attempts_college_student').on(t.collegeId, t.studentId),
    index('idx_test_attempts_assessment').on(t.assessmentId),
  ],
);

export const studentAnswers = pgTable(
  'student_answers',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    attemptId: uuid('attempt_id')
      .notNull()
      .references(() => testAttempts.id, { onDelete: 'cascade' }),
    questionId: uuid('question_id')
      .notNull()
      .references(() => questions.id, { onDelete: 'cascade' }),
    selectedOptionId: uuid('selected_option_id').references(() => questionOptions.id, {
      onDelete: 'set null',
    }),
    numericResponse: text('numeric_response'),
    isCorrect: boolean('is_correct').notNull().default(false),
    marksAwarded: numeric('marks_awarded', { precision: 5, scale: 2 }).default('0').notNull(),
    answeredAt: timestamp('answered_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('uq_student_answer_attempt_question').on(t.attemptId, t.questionId),
    index('idx_student_answers_college').on(t.collegeId),
  ],
);

export const codingSubmissions = pgTable(
  'coding_submissions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    problemId: uuid('problem_id')
      .notNull()
      .references(() => codingProblems.id, { onDelete: 'cascade' }),
    attemptId: uuid('attempt_id').references(() => testAttempts.id, {
      onDelete: 'set null',
    }),
    language: codingLanguageEnum('language').notNull(),
    sourceCode: text('source_code').notNull(),
    status: submissionStatusEnum('status').notNull().default('PENDING'),
    passedCases: integer('passed_cases').notNull().default(0),
    totalCases: integer('total_cases').notNull().default(0),
    executionTimeMs: integer('execution_time_ms'),
    memoryUsedKb: integer('memory_used_kb'),
    judge0Token: text('judge0_token'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_coding_submissions_college_student').on(t.collegeId, t.studentId),
    index('idx_coding_submissions_problem').on(t.problemId),
  ],
);

export const learningProgress = pgTable(
  'learning_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    domain: text('domain').notNull(), // QUANTITATIVE | LOGICAL | VERBAL | CODING | TECHNICAL
    topic: text('topic').notNull(),
    questionsAttempted: integer('questions_attempted').notNull().default(0),
    questionsCorrect: integer('questions_correct').notNull().default(0),
    masteryPercent: integer('mastery_percent').notNull().default(0),
    lastPracticedAt: timestamp('last_practiced_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('uq_learning_progress_student_topic').on(t.studentId, t.domain, t.topic),
    index('idx_learning_progress_college').on(t.collegeId),
  ],
);

// ============================================================================
// 4. AI SERVICES (TUTORING, FEEDBACK, STUDY PLANS, MOCK INTERVIEWS)
// ============================================================================

export const aiConversations = pgTable(
  'ai_conversations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    serviceType: text('service_type').notNull(), // TUTOR | WEAKNESS_ANALYSIS | MOCK_INTERVIEW
    topic: text('topic'),
    promptVersion: text('prompt_version').notNull().default('v1.0'),
    modelName: text('model_name').notNull().default('gemini-4-hydrogen'),
    messages: jsonb('messages')
      .$type<Array<{ role: 'user' | 'assistant'; content: string; createdAt: string }>>()
      .notNull()
      .default([]),
    totalTokensUsed: integer('total_tokens_used').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_ai_conversations_college_user').on(t.collegeId, t.userId)],
);

export const aiFeedback = pgTable(
  'ai_feedback',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    referenceType: text('reference_type').notNull(), // ATTEMPT | CODING_SUBMISSION | INTERVIEW
    referenceId: uuid('reference_id').notNull(),
    promptVersion: text('prompt_version').notNull().default('v1.0'),
    modelName: text('model_name').notNull().default('gemini-4-hydrogen'),
    structuredFeedback: jsonb('structured_feedback').$type<Record<string, unknown>>().notNull(),
    tokensUsed: integer('tokens_used').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_ai_feedback_college_student').on(t.collegeId, t.studentId)],
);

export const studyPlans = pgTable(
  'study_plans',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    targetCompanies: jsonb('target_companies').$type<string[]>().notNull().default([]),
    weeklyHours: integer('weekly_hours').notNull().default(12),
    isAiGenerated: boolean('is_ai_generated').notNull().default(true),
    promptVersion: text('prompt_version').default('v1.0'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_study_plans_college_student').on(t.collegeId, t.studentId)],
);

export const studyPlanTasks = pgTable(
  'study_plan_tasks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    studyPlanId: uuid('study_plan_id')
      .notNull()
      .references(() => studyPlans.id, { onDelete: 'cascade' }),
    weekNumber: integer('week_number').notNull().default(1),
    domain: text('domain').notNull(),
    title: text('title').notNull(),
    description: text('description'),
    isCompleted: boolean('is_completed').notNull().default(false),
    dueDate: timestamp('due_date', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_study_plan_tasks_plan').on(t.studyPlanId)],
);

export const interviewSessions = pgTable(
  'interview_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    interviewType: text('interview_type').notNull(), // TECHNICAL | HR | SYSTEM_DESIGN
    targetRole: text('target_role').notNull(),
    status: text('status').notNull().default('IN_PROGRESS'),
    transcript: jsonb('transcript')
      .$type<Array<{ speaker: string; text: string; timestamp: string }>>()
      .notNull()
      .default([]),
    evaluationSummary: jsonb('evaluation_summary').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
  },
  (t) => [index('idx_interview_sessions_college_student').on(t.collegeId, t.studentId)],
);

// ============================================================================
// 5. PLACEMENT DRIVES, APPLICATIONS, NOTIFICATIONS & GOVERNANCE
// ============================================================================

export const companies = pgTable(
  'companies',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id').references(() => colleges.id, {
      onDelete: 'cascade',
    }), // NULL = shared verified company catalog
    name: text('name').notNull(),
    industry: text('industry').notNull(),
    website: text('website'),
    prepSyllabus: jsonb('prep_syllabus').$type<Record<string, unknown>>().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_companies_college').on(t.collegeId)],
);

export const placementDrives = pgTable(
  'placement_drives',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    createdById: uuid('created_by_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    roleTitle: text('role_title').notNull(),
    ctcPackage: text('ctc_package').notNull(),
    location: text('location').notNull(),
    minCgpa: numeric('min_cgpa', { precision: 4, scale: 2 }).default('6.00').notNull(),
    maxBacklogs: integer('max_backlogs').notNull().default(0),
    eligibleGraduationYear: integer('eligible_graduation_year').notNull(),
    status: driveStatusEnum('status').notNull().default('OPEN'),
    applicationDeadline: timestamp('application_deadline', { withTimezone: true }).notNull(),
    driveDate: timestamp('drive_date', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_placement_drives_college_status').on(t.collegeId, t.status),
  ],
);

export const driveApplications = pgTable(
  'drive_applications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    driveId: uuid('drive_id')
      .notNull()
      .references(() => placementDrives.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    status: applicationStatusEnum('status').notNull().default('APPLIED'),
    eligibilityVerified: boolean('eligibility_verified').notNull().default(true),
    notes: text('notes'),
    appliedAt: timestamp('applied_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('uq_drive_application_student').on(t.driveId, t.studentId),
    index('idx_drive_applications_college').on(t.collegeId),
  ],
);

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id').references(() => colleges.id, {
      onDelete: 'cascade',
    }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    message: text('message').notNull(),
    category: text('category').notNull().default('SYSTEM'), // DRIVE | ASSESSMENT | STUDY_PLAN | SYSTEM
    isRead: boolean('is_read').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_notifications_user_read').on(t.userId, t.isRead)],
);

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id').references(() => colleges.id, {
      onDelete: 'set null',
    }),
    actorId: uuid('actor_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    actorRole: text('actor_role').notNull(),
    action: text('action').notNull(),
    resourceType: text('resource_type').notNull(),
    resourceId: text('resource_id'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().default({}),
    ipAddress: text('ip_address'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_audit_logs_college_created').on(t.collegeId, t.createdAt),
    index('idx_audit_logs_actor').on(t.actorId),
  ],
);

export const platformConfigs = pgTable('platform_configs', {
  key: text('key').primaryKey(),
  value: jsonb('value').$type<Record<string, unknown>>().notNull(),
  updatedById: uuid('updated_by_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================================
// 6. COMPLETE APTITUDE SYLLABUS, LESSONS, EXAMPLES, FORMULAS & RESOURCES
// ============================================================================

export const aptitudeSubjects = pgTable(
  'aptitude_subjects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id').references(() => colleges.id, { onDelete: 'cascade' }),
    code: text('code').notNull().unique(), // QUANTITATIVE_APTITUDE | LOGICAL_REASONING | VERBAL_ABILITY | DATA_INTERPRETATION | ANALYTICAL_CRITICAL_REASONING | NON_VERBAL_REASONING
    name: text('name').notNull(),
    description: text('description').notNull(),
    displayOrder: integer('display_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_aptitude_subjects_college').on(t.collegeId)],
);

export const aptitudeTopics = pgTable(
  'aptitude_topics',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id').references(() => colleges.id, { onDelete: 'cascade' }),
    subjectId: uuid('subject_id')
      .notNull()
      .references(() => aptitudeSubjects.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    summary: text('summary').notNull(),
    difficulty: difficultyEnum('difficulty').notNull().default('MEDIUM'),
    estimatedMinutes: integer('estimated_minutes').notNull().default(30),
    displayOrder: integer('display_order').notNull().default(0),
    unitName: text('unit_name'),
    chapterNumber: integer('chapter_number'),
    learningObjectives: jsonb('learning_objectives').$type<string[]>().notNull().default([]),
    whyImportant: text('why_important'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_aptitude_topics_subject').on(t.subjectId, t.displayOrder),
    index('idx_aptitude_topics_college').on(t.collegeId),
  ],
);

export const aptitudeSubtopics = pgTable(
  'aptitude_subtopics',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    topicId: uuid('topic_id')
      .notNull()
      .references(() => aptitudeTopics.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    summary: text('summary').notNull(),
    orderIndex: integer('order_index').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_aptitude_subtopics_topic').on(t.topicId, t.orderIndex)],
);

export const aptitudeLessons = pgTable(
  'aptitude_lessons',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id').references(() => colleges.id, { onDelete: 'cascade' }),
    topicId: uuid('topic_id')
      .notNull()
      .references(() => aptitudeTopics.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    introduction: text('introduction').notNull(),
    prerequisites: jsonb('prerequisites').$type<string[]>().notNull().default([]),
    conceptExplanation: text('concept_explanation').notNull(),
    shortcutsAndTechniques: jsonb('shortcuts_and_techniques').$type<string[]>().notNull().default([]),
    shortcutCards: jsonb('shortcut_cards')
      .$type<
        Array<{
          name: string;
          trick: string;
          whenToUse: string;
          workedExample: string;
          timeSaving: string;
          commonMistake: string;
        }>
      >()
      .notNull()
      .default([]),
    commonMistakes: jsonb('common_mistakes').$type<string[]>().notNull().default([]),
    revisionRecommendations: text('revision_recommendations').notNull(),
    curriculumVersion: integer('curriculum_version').notNull().default(2),
    estimatedMinutes: integer('estimated_minutes').notNull().default(20),
    orderIndex: integer('order_index').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_aptitude_lessons_topic').on(t.topicId, t.orderIndex)],
);

export const lessonExamples = pgTable(
  'lesson_examples',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    lessonId: uuid('lesson_id')
      .notNull()
      .references(() => aptitudeLessons.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    problemStatement: text('problem_statement').notNull(),
    solutionSteps: jsonb('solution_steps').$type<string[]>().notNull().default([]),
    givenInfo: text('given_info'),
    requiredResult: text('required_result'),
    formulaUsed: text('formula_used'),
    methodExplanation: text('method_explanation'),
    shortcutUsed: text('shortcut_used'),
    finalAnswer: text('final_answer').notNull(),
    difficulty: difficultyEnum('difficulty').notNull().default('EASY'),
    orderIndex: integer('order_index').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_lesson_examples_lesson').on(t.lessonId, t.orderIndex)],
);

export const aptitudeFormulas = pgTable(
  'aptitude_formulas',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    topicId: uuid('topic_id')
      .notNull()
      .references(() => aptitudeTopics.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    expression: text('expression').notNull(),
    usageNotes: text('usage_notes').notNull(),
    workedExample: text('worked_example'),
    orderIndex: integer('order_index').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_aptitude_formulas_topic').on(t.topicId, t.orderIndex)],
);

export const lessonResources = pgTable(
  'lesson_resources',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    lessonId: uuid('lesson_id')
      .notNull()
      .references(() => aptitudeLessons.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    resourceType: text('resource_type').notNull().default('CHEAT_SHEET'),
    contentSummary: text('content_summary').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_lesson_resources_lesson').on(t.lessonId)],
);

// ============================================================================
// 7. DAILY MISSION CENTRE, TOPIC PROGRESS, BOOKMARKS & REVISION
// ============================================================================

export const dailyMissions = pgTable(
  'daily_missions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id').references(() => colleges.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description').notNull(),
    taskType: missionCategoryEnum('task_type').notNull(),
    topicId: uuid('topic_id').references(() => aptitudeTopics.id, { onDelete: 'set null' }),
    difficulty: difficultyEnum('difficulty').notNull().default('MEDIUM'),
    estimatedDurationMinutes: integer('estimated_duration_minutes').notNull().default(20),
    xpReward: integer('xp_reward').notNull().default(50),
    targetCount: integer('target_count').notNull().default(1),
    completionCriteria: text('completion_criteria').notNull(),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_daily_missions_type').on(t.taskType, t.isActive)],
);

export const studentDailyMissions = pgTable(
  'student_daily_missions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    missionDate: text('mission_date').notNull(), // YYYY-MM-DD (UTC)
    totalTasks: integer('total_tasks').notNull().default(0),
    completedTasks: integer('completed_tasks').notNull().default(0),
    totalXpPossible: integer('total_xp_possible').notNull().default(0),
    xpEarned: integer('xp_earned').notNull().default(0),
    generationReason: text('generation_reason').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('uq_student_daily_mission_date').on(t.studentId, t.missionDate),
    index('idx_student_daily_missions_college').on(t.collegeId, t.missionDate),
  ],
);

export const missionTasks = pgTable(
  'mission_tasks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentDailyMissionId: uuid('student_daily_mission_id')
      .notNull()
      .references(() => studentDailyMissions.id, { onDelete: 'cascade' }),
    missionId: uuid('mission_id').references(() => dailyMissions.id, { onDelete: 'set null' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    topicId: uuid('topic_id').references(() => aptitudeTopics.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    description: text('description').notNull(),
    taskType: missionCategoryEnum('task_type').notNull(),
    difficulty: difficultyEnum('difficulty').notNull().default('MEDIUM'),
    estimatedDurationMinutes: integer('estimated_duration_minutes').notNull().default(20),
    xpReward: integer('xp_reward').notNull().default(50),
    dueDate: timestamp('due_date', { withTimezone: true }).notNull(),
    status: missionStatusEnum('status').notNull().default('PENDING'),
    completionCriteria: text('completion_criteria').notNull(),
    targetCount: integer('target_count').notNull().default(1),
    progressCount: integer('progress_count').notNull().default(0),
    xpAwarded: boolean('xp_awarded').notNull().default(false),
    verifiedAt: timestamp('verified_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_mission_tasks_daily_student').on(t.studentDailyMissionId, t.status),
    index('idx_mission_tasks_student_type').on(t.studentId, t.taskType),
    index('idx_mission_tasks_college').on(t.collegeId),
  ],
);

export const studentMissionProgress = pgTable(
  'student_mission_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    missionTaskId: uuid('mission_task_id')
      .notNull()
      .references(() => missionTasks.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    eventType: text('event_type').notNull(), // LESSON_COMPLETED | QUESTION_SOLVED | SPEED_DRILL | REVISION_RESOLVED | ASSESSMENT_SUBMITTED | CODING_ACCEPTED
    referenceId: text('reference_id'),
    deltaCount: integer('delta_count').notNull().default(1),
    verifiedByServer: boolean('verified_by_server').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_student_mission_progress_task').on(t.missionTaskId),
    index('idx_student_mission_progress_college').on(t.collegeId, t.studentId),
  ],
);

export const studentTopicProgress = pgTable(
  'student_topic_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    topicId: uuid('topic_id')
      .notNull()
      .references(() => aptitudeTopics.id, { onDelete: 'cascade' }),
    lessonCompleted: boolean('lesson_completed').notNull().default(false),
    questionsAttempted: integer('questions_attempted').notNull().default(0),
    questionsCorrect: integer('questions_correct').notNull().default(0),
    easyAttempted: integer('easy_attempted').notNull().default(0),
    easyCorrect: integer('easy_correct').notNull().default(0),
    mediumAttempted: integer('medium_attempted').notNull().default(0),
    mediumCorrect: integer('medium_correct').notNull().default(0),
    hardAttempted: integer('hard_attempted').notNull().default(0),
    hardCorrect: integer('hard_correct').notNull().default(0),
    totalTimeSeconds: integer('total_time_seconds').notNull().default(0),
    avgTimePerQuestionSeconds: integer('avg_time_per_question_seconds').notNull().default(0),
    unlockedDifficulty: difficultyEnum('unlocked_difficulty').notNull().default('EASY'),
    needsConceptRevision: boolean('needs_concept_revision').notNull().default(false),
    timedPracticeBestScore: integer('timed_practice_best_score').notNull().default(0),
    assessmentBestScore: integer('assessment_best_score').notNull().default(0),
    completionPercent: integer('completion_percent').notNull().default(0),
    masteryStatus: masteryStatusEnum('mastery_status').notNull().default('NOT_STARTED'),
    nextRevisionAt: timestamp('next_revision_at', { withTimezone: true }),
    lastSection: text('last_section').notNull().default('intro'),
    lastReadingUpdatedAt: timestamp('last_reading_updated_at', { withTimezone: true }),
    lastPracticedAt: timestamp('last_practiced_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('uq_student_topic_progress').on(t.studentId, t.topicId),
    index('idx_student_topic_progress_college').on(t.collegeId, t.studentId),
  ],
);

export const studentQuestionAttempts = pgTable(
  'student_question_attempts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    questionId: uuid('question_id')
      .notNull()
      .references(() => questions.id, { onDelete: 'cascade' }),
    topicId: uuid('topic_id').references(() => aptitudeTopics.id, { onDelete: 'set null' }),
    difficulty: difficultyEnum('difficulty').notNull(),
    selectedOptionId: uuid('selected_option_id').references(() => questionOptions.id, {
      onDelete: 'set null',
    }),
    isCorrect: boolean('is_correct').notNull().default(false),
    timeSpentSeconds: integer('time_spent_seconds').notNull().default(30),
    mode: text('mode').notNull().default('PRACTICE'), // PRACTICE | TIMED_PRACTICE | TOPIC_ASSESSMENT | REVISION
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_sqa_student_topic').on(t.studentId, t.topicId, t.createdAt),
    index('idx_sqa_college').on(t.collegeId),
  ],
);

export const studentBookmarks = pgTable(
  'student_bookmarks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    topicId: uuid('topic_id').references(() => aptitudeTopics.id, { onDelete: 'cascade' }),
    questionId: uuid('question_id').references(() => questions.id, { onDelete: 'cascade' }),
    note: text('note'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_student_bookmarks_student').on(t.studentId),
    index('idx_student_bookmarks_college').on(t.collegeId),
  ],
);

export const studentWrongAnswers = pgTable(
  'student_wrong_answers',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    questionId: uuid('question_id')
      .notNull()
      .references(() => questions.id, { onDelete: 'cascade' }),
    topicId: uuid('topic_id').references(() => aptitudeTopics.id, { onDelete: 'set null' }),
    selectedOptionId: uuid('selected_option_id').references(() => questionOptions.id, {
      onDelete: 'set null',
    }),
    numericResponse: text('numeric_response'),
    wrongAttemptsCount: integer('wrong_attempts_count').notNull().default(1),
    reattemptedCount: integer('reattempted_count').notNull().default(0),
    resolved: boolean('resolved').notNull().default(false),
    aiExplanation: text('ai_explanation'),
    lastAttemptedAt: timestamp('last_attempted_at', { withTimezone: true }).defaultNow().notNull(),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  },
  (t) => [
    uniqueIndex('uq_student_wrong_answer_question').on(t.studentId, t.questionId),
    index('idx_student_wrong_answers_college').on(t.collegeId, t.studentId, t.resolved),
  ],
);

// ============================================================================
// 8. GAMIFICATION: STREAKS, XP & ACHIEVEMENTS
// ============================================================================

export const studentStreaks = pgTable(
  'student_streaks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: 'cascade' }),
    currentDailyStreak: integer('current_daily_streak').notNull().default(0),
    longestDailyStreak: integer('longest_daily_streak').notNull().default(0),
    currentWeeklyStreak: integer('current_weekly_streak').notNull().default(0),
    longestWeeklyStreak: integer('longest_weekly_streak').notNull().default(0),
    lastActiveDate: text('last_active_date'), // YYYY-MM-DD
    lastActiveWeek: text('last_active_week'), // YYYY-Www
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_student_streaks_college').on(t.collegeId)],
);

export const studentXp = pgTable(
  'student_xp',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: 'cascade' }),
    totalXp: integer('total_xp').notNull().default(0),
    weeklyXp: integer('weekly_xp').notNull().default(0),
    monthlyXp: integer('monthly_xp').notNull().default(0),
    level: integer('level').notNull().default(1),
    missionsCompletedTotal: integer('missions_completed_total').notNull().default(0),
    activeDaysThisMonth: integer('active_days_this_month').notNull().default(0),
    weekBucket: text('week_bucket'), // YYYY-Www
    monthBucket: text('month_bucket'), // YYYY-MM
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_student_xp_college_weekly').on(t.collegeId, t.weeklyXp)],
);

export const studentAchievements = pgTable(
  'student_achievements',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    badgeCode: text('badge_code').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    xpBonus: integer('xp_bonus').notNull().default(0),
    earnedAt: timestamp('earned_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('uq_student_achievement_badge').on(t.studentId, t.badgeCode),
    index('idx_student_achievements_college').on(t.collegeId),
  ],
);

export const studyFocusSessions = pgTable(
  'study_focus_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    collegeId: uuid('college_id')
      .notNull()
      .references(() => colleges.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    sessionType: text('session_type').notNull().default('FOCUS'), // FOCUS | SHORT_BREAK | LONG_BREAK
    durationMinutes: integer('duration_minutes').notNull().default(25),
    completedAt: timestamp('completed_at', { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('idx_study_focus_sessions_college_student').on(t.collegeId, t.studentId, t.completedAt),
    index('idx_study_focus_sessions_student_completed').on(t.studentId, t.completedAt),
  ],
);

