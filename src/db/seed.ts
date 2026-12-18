import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  aptitudeCategories,
  assessments,
  batches,
  codingProblems,
  colleges,
  companies,
  departments,
  placementDrives,
  platformConfigs,
  questionOptions,
  questions,
  testCases,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

/**
 * Idempotent catalog seeder for reference colleges, departments, batches,
 * verified aptitude categories, coding problems (with hidden test cases stored server-side),
 * and starter placement drives.
 * Runs lazily only when the colleges table is empty.
 */
export async function ensureCatalogSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    try {
      const [{ total }] = await db.select({ total: count() }).from(colleges);
      if (Number(total) > 0) {
        return;
      }

      // 1. Starter Colleges (Multi-Tenant Isolation Tenants)
      const insertedColleges = await db
        .insert(colleges)
        .values([
          {
            name: 'National Institute of Engineering & Technology',
            code: 'NIET-CHN',
            domain: 'niet.edu.in',
            city: 'Chennai',
            state: 'Tamil Nadu',
            tier: 'ENTERPRISE',
            aiDailyTokenLimit: 500000,
          },
          {
            name: 'Deccan Institute of Computing Sciences',
            code: 'DICS-HYD',
            domain: 'dics.edu.in',
            city: 'Hyderabad',
            state: 'Telangana',
            tier: 'STANDARD',
            aiDailyTokenLimit: 250000,
          },
        ])
        .returning();

      const niet = insertedColleges[0];
      const dics = insertedColleges[1];

      // 2. Departments & Batches per College
      const nietDepts = await db
        .insert(departments)
        .values([
          { collegeId: niet.id, name: 'Computer Science & Engineering', code: 'CSE', hodName: 'Dr. R. Subramanian' },
          { collegeId: niet.id, name: 'Electronics & Communication', code: 'ECE', hodName: 'Dr. K. Meenakshi' },
          { collegeId: niet.id, name: 'Information Technology', code: 'IT', hodName: 'Prof. S. Karthikeyan' },
        ])
        .returning();

      const dicsDepts = await db
        .insert(departments)
        .values([
          { collegeId: dics.id, name: 'Computer Science & Engineering', code: 'CSE', hodName: 'Dr. A. Deshmukh' },
          { collegeId: dics.id, name: 'Data Science & AI', code: 'DSAI', hodName: 'Dr. P. Rao' },
        ])
        .returning();

      const nietBatches = await db
        .insert(batches)
        .values([
          { collegeId: niet.id, departmentId: nietDepts[0].id, name: 'CSE-2027-A', graduationYear: 2027, section: 'A' },
          { collegeId: niet.id, departmentId: nietDepts[0].id, name: 'CSE-2027-B', graduationYear: 2027, section: 'B' },
          { collegeId: niet.id, departmentId: nietDepts[1].id, name: 'ECE-2027-A', graduationYear: 2027, section: 'A' },
        ])
        .returning();

      await db.insert(batches).values([
        { collegeId: dics.id, departmentId: dicsDepts[0].id, name: 'CSE-2027-CORE', graduationYear: 2027, section: 'A' },
        { collegeId: dics.id, departmentId: dicsDepts[1].id, name: 'DSAI-2027-A', graduationYear: 2027, section: 'A' },
      ]);

      // 3. Global Verified Aptitude Categories & Starter Questions
      const categories = await db
        .insert(aptitudeCategories)
        .values([
          {
            collegeId: null,
            name: 'Quantitative Aptitude',
            slug: 'quantitative-aptitude',
            domain: 'QUANTITATIVE',
            description: 'Percentages, time & work, probability, permutations, and number theory.',
          },
          {
            collegeId: null,
            name: 'Logical Reasoning',
            slug: 'logical-reasoning',
            domain: 'LOGICAL',
            description: 'Syllogisms, seating arrangements, blood relations, and data sufficiency.',
          },
          {
            collegeId: null,
            name: 'Verbal Ability',
            slug: 'verbal-ability',
            domain: 'VERBAL',
            description: 'Reading comprehension, sentence correction, and critical reasoning.',
          },
          {
            collegeId: null,
            name: 'Technical Foundations',
            slug: 'technical-foundations',
            domain: 'TECHNICAL',
            description: 'Operating systems, DBMS, computer networks, and object-oriented design.',
          },
        ])
        .returning();

      const quantQ = await db
        .insert(questions)
        .values({
          collegeId: null,
          categoryId: categories[0].id,
          topic: 'Time & Work',
          difficulty: 'MEDIUM',
          questionType: 'MCQ_SINGLE',
          prompt:
            'Two pipes A and B can fill a campus server cooling tank in 12 hours and 16 hours respectively. If both pipes are opened together and pipe A is closed after 4 hours, how many more hours will pipe B take to fill the remaining tank?',
          explanation:
            'In 4 hours, A + B complete 4 * (1/12 + 1/16) = 4 * (7/48) = 7/12 of the tank. Remaining = 5/12. Pipe B alone fills 1/16 per hour, so remaining time = (5/12) / (1/16) = 20/3 = 6 hours 40 minutes.',
          isAiGenerated: false,
          isVerified: true,
        })
        .returning();

      await db.insert(questionOptions).values([
        { questionId: quantQ[0].id, label: 'A', optionText: '5 hours 30 minutes', isCorrect: false },
        { questionId: quantQ[0].id, label: 'B', optionText: '6 hours 40 minutes', isCorrect: true },
        { questionId: quantQ[0].id, label: 'C', optionText: '7 hours 15 minutes', isCorrect: false },
        { questionId: quantQ[0].id, label: 'D', optionText: '6 hours 20 minutes', isCorrect: false },
      ]);

      // 4. Global Verified Coding Problems + Server-Side Test Cases (Hidden never returned to browser)
      const [twoSum] = await db
        .insert(codingProblems)
        .values({
          collegeId: null,
          title: 'Pair Sum in Sorted Telemetry Stream',
          slug: 'pair-sum-telemetry-stream',
          difficulty: 'EASY',
          topics: ['Arrays', 'Two Pointers', 'Hashing'],
          statement:
            'Given an integer array nums of length n and an integer target, return the 0-based indices of the two distinct elements whose sum equals target. Assume exactly one valid solution exists.',
          constraints: '2 <= n <= 10^5, -10^9 <= nums[i] <= 10^9, Time limit: 2000ms',
          sampleInput: '4\n2 7 11 15\n9',
          sampleOutput: '0 1',
          starterCode: {
            PYTHON: 'def solve(nums, target):\n    # Write your solution\n    pass',
            JAVASCRIPT: 'function solve(nums, target) {\n  // Write your solution\n}',
            JAVA: 'class Solution {\n  public int[] solve(int[] nums, int target) {\n    return new int[]{};\n  }\n}',
            CPP: '#include <vector>\nusing namespace std;\nvector<int> solve(vector<int>& nums, int target) {\n  return {};\n}',
            C: '// Implement two sum indices lookup\n',
          },
          isVerified: true,
        })
        .returning();

      await db.insert(testCases).values([
        { problemId: twoSum.id, inputData: '4\n2 7 11 15\n9', expectedOutput: '0 1', isHidden: false, orderIndex: 1 },
        { problemId: twoSum.id, inputData: '3\n3 2 4\n6', expectedOutput: '1 2', isHidden: true, orderIndex: 2 },
        { problemId: twoSum.id, inputData: '2\n-3 3\n0', expectedOutput: '0 1', isHidden: true, orderIndex: 3 },
      ]);

      // 5. Verified Starter Assessments for NIET
      await db.insert(assessments).values([
        {
          collegeId: niet.id,
          batchId: nietBatches[0].id,
          title: 'Campus Placement Readiness Diagnostic — 2027 Cohort',
          description: 'Baseline evaluation covering quantitative aptitude, logical reasoning, and algorithmic problem solving.',
          assessmentType: 'MOCK_TEST',
          durationMinutes: 60,
          totalMarks: 100,
          passingPercentage: 60,
          isPublished: true,
          startsAt: new Date(),
          endsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
        {
          collegeId: niet.id,
          batchId: nietBatches[0].id,
          title: 'Quantitative & Probability Sprint 01',
          description: 'Timed 30-minute sprint focused on probability, combinatorics, and data interpretation.',
          assessmentType: 'APTITUDE',
          durationMinutes: 30,
          totalMarks: 50,
          passingPercentage: 60,
          isPublished: true,
          startsAt: new Date(),
          endsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        },
      ]);

      // 6. Verified Companies & Placement Drives for NIET
      const insertedCompanies = await db
        .insert(companies)
        .values([
          {
            collegeId: null,
            name: 'Zoho Corporation',
            industry: 'Enterprise SaaS',
            website: 'https://www.zoho.com',
            prepSyllabus: { rounds: ['Aptitude & C Output', 'Programming', 'Advanced Programming', 'Technical HR'] },
          },
          {
            collegeId: null,
            name: 'Razorpay Engineering',
            industry: 'Fintech Infrastructure',
            website: 'https://razorpay.com',
            prepSyllabus: { rounds: ['DSA Coding', 'Machine Coding', 'System Design', 'Hiring Manager'] },
          },
          {
            collegeId: null,
            name: 'Infosys Specialist Programmer',
            industry: 'IT Consulting & Cloud',
            website: 'https://www.infosys.com',
            prepSyllabus: { rounds: ['3-Problem Coding Test', 'Technical Interview'] },
          },
        ])
        .returning();

      await db.insert(placementDrives).values([
        {
          collegeId: niet.id,
          companyId: insertedCompanies[0].id,
          roleTitle: 'Member Technical Staff (Product Engineering)',
          ctcPackage: '8.4 LPA',
          location: 'Chennai',
          minCgpa: '7.00',
          maxBacklogs: 0,
          eligibleGraduationYear: 2027,
          status: 'OPEN',
          applicationDeadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
          driveDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000),
        },
        {
          collegeId: niet.id,
          companyId: insertedCompanies[1].id,
          roleTitle: 'Software Development Engineer — Backend',
          ctcPackage: '18.5 LPA',
          location: 'Bengaluru',
          minCgpa: '7.50',
          maxBacklogs: 0,
          eligibleGraduationYear: 2027,
          status: 'OPEN',
          applicationDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          driveDate: new Date(Date.now() + 24 * 24 * 60 * 60 * 1000),
        },
      ]);

      // 7. Default Platform Configs
      await db.insert(platformConfigs).values([
        {
          key: 'ai_governance',
          value: {
            requireHumanVerificationForBank: true,
            defaultTutorModel: 'gemini-4-hydrogen',
            hintBeforeAnswerEnforced: true,
            globalDailyTokenLimit: 2500000,
          },
        },
        {
          key: 'security_policy',
          value: {
            strictTenantIsolation: true,
            allowSelfRegistrationRoles: ['STUDENT', 'TRAINER', 'PLACEMENT_OFFICER'],
            hideHiddenTestCasesFromBrowser: true,
          },
        },
      ]);
    } catch (error) {
      seedPromise = null;
      throw error;
    }
  })();

  return seedPromise;
}
