# PlacePrep AI — PostgreSQL Database Schema

All tables use UUID primary keys (`gen_random_uuid()`), timezone-aware timestamps (`TIMESTAMPTZ`), foreign keys, and tenant indexes on `college_id`.

## Table Groups

1. **Multi-Tenant Organization**: `colleges`, `departments`, `batches`, `users`, `student_profiles`, `trainers`, `trainer_assignments`
2. **Question Bank & Coding**: `aptitude_categories`, `questions` (linked via `aptitude_topic_id`), `question_options`, `coding_problems`, `test_cases` (hidden test cases remain server-side)
3. **Complete Aptitude Syllabus & Lessons**: `aptitude_subjects`, `aptitude_topics` (106 topics across 6 subjects), `aptitude_subtopics`, `aptitude_lessons`, `lesson_examples`, `aptitude_formulas`, `lesson_resources`
4. **Daily Mission Centre & Topic Progress**: `daily_missions`, `student_daily_missions`, `mission_tasks` (with `xp_awarded` anti-duplicate guard), `student_mission_progress`, `student_topic_progress`, `student_bookmarks`, `student_wrong_answers`
5. **Gamification**: `student_streaks`, `student_xp`, `student_achievements`
6. **Assessments & Attempts**: `assessments`, `assessment_questions`, `test_attempts`, `student_answers`, `coding_submissions`, `learning_progress`
7. **AI Services & Guidance**: `ai_conversations`, `ai_feedback`, `study_plans`, `study_plan_tasks`, `interview_sessions`
8. **Recruitment & Governance**: `companies`, `placement_drives`, `drive_applications`, `notifications`, `audit_logs`, `platform_configs`
