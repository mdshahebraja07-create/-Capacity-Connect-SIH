import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';
import path from 'path';
import fs from 'fs';
import * as schema from './schema.ts';

let dbInstance: any = null;
let pgliteInstance: PGlite | null = null;
let pgPoolInstance: pg.Pool | null = null;

export async function getDb() {
  if (dbInstance) {
    return dbInstance;
  }

  const databaseUrl = process.env.DATABASE_URL;

  if (databaseUrl && databaseUrl.trim().length > 0) {
    try {
      console.log('Connecting to PostgreSQL database via DATABASE_URL...');
      pgPoolInstance = new pg.Pool({
        connectionString: databaseUrl,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
      });
      dbInstance = drizzlePg(pgPoolInstance, { schema });
      console.log('Connected to PostgreSQL database successfully.');
      return dbInstance;
    } catch (err) {
      console.error('Failed to connect to DATABASE_URL, falling back to embedded persistent PostgreSQL (PGlite):', err);
    }
  }

  // Fallback to embedded PGlite persistent database
  console.log('Initializing embedded persistent PostgreSQL (PGlite)...');
  const isServerless = !!(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.LAMBDA_TASK_ROOT);
  const dataDir = isServerless
    ? path.join('/tmp', '.data', 'postgres')
    : path.join(process.cwd(), '.data', 'postgres');

  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    pgliteInstance = new PGlite(dataDir);
  } catch (fsErr) {
    console.warn('Could not initialize PGlite directory on filesystem, falling back to memory mode:', fsErr);
    pgliteInstance = new PGlite();
  }

  await pgliteInstance.waitReady;
  dbInstance = drizzlePglite(pgliteInstance, { schema });
  console.log('PGlite PostgreSQL engine initialized at:', dataDir);
  return dbInstance;
}

export async function executeRawSql(sqlQuery: string, params: any[] = []) {
  if (pgPoolInstance) {
    return await pgPoolInstance.query(sqlQuery, params);
  } else if (pgliteInstance) {
    return await pgliteInstance.query(sqlQuery, params);
  } else {
    await getDb();
    if (pgPoolInstance) return await pgPoolInstance.query(sqlQuery, params);
    if (pgliteInstance) return await pgliteInstance.query(sqlQuery, params);
  }
}

export async function initDatabase() {
  console.log('Verifying & migrating database tables...');
  await getDb();

  const ddlStatements = [
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      is_email_verified BOOLEAN NOT NULL DEFAULT FALSE,
      email_verification_token TEXT,
      password_reset_token TEXT,
      password_reset_expires TIMESTAMP,
      full_name TEXT NOT NULL,
      avatar_url TEXT,
      phone TEXT,
      location TEXT,
      bio TEXT,
      qualifications TEXT,
      education TEXT,
      work_experience TEXT,
      skills TEXT,
      interests TEXT,
      career_goals TEXT,
      expertise TEXT,
      subjects TEXT,
      years_experience INTEGER DEFAULT 0,
      rejection_reason TEXT,
      organization TEXT DEFAULT 'Capacity Connect Hub',
      department TEXT DEFAULT 'General',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      subject TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'INTERMEDIATE',
      trainer_id TEXT NOT NULL REFERENCES users(id),
      duration TEXT NOT NULL,
      objectives TEXT NOT NULL,
      prerequisites TEXT,
      thumbnail_url TEXT,
      status TEXT NOT NULL DEFAULT 'DRAFT',
      organization TEXT DEFAULT 'Capacity Connect Hub',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS course_modules (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT,
      order_index INTEGER NOT NULL DEFAULT 0,
      learning_objectives TEXT,
      content TEXT,
      video_url TEXT,
      duration_minutes INTEGER DEFAULT 20,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS course_enrollments (
      id TEXT PRIMARY KEY,
      trainee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      progress INTEGER NOT NULL DEFAULT 0,
      completed_modules TEXT DEFAULT '[]',
      is_completed BOOLEAN NOT NULL DEFAULT FALSE,
      completed_at TIMESTAMP,
      enrolled_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE(trainee_id, course_id)
    );`,

    `CREATE TABLE IF NOT EXISTS resources (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      trainer_id TEXT NOT NULL REFERENCES users(id),
      course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
      module_id TEXT REFERENCES course_modules(id) ON DELETE SET NULL,
      file_type TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      file_name TEXT NOT NULL,
      storage_path TEXT NOT NULL,
      version INTEGER NOT NULL DEFAULT 1,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      visibility TEXT NOT NULL DEFAULT 'COURSE_ONLY',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS resource_versions (
      id TEXT PRIMARY KEY,
      resource_id TEXT NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
      version_number INTEGER NOT NULL,
      file_name TEXT NOT NULL,
      storage_path TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      uploaded_by TEXT NOT NULL REFERENCES users(id),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS assessments (
      id TEXT PRIMARY KEY,
      course_id TEXT REFERENCES courses(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT,
      type TEXT NOT NULL DEFAULT 'STANDALONE',
      time_limit_minutes INTEGER NOT NULL DEFAULT 30,
      pass_percentage INTEGER NOT NULL DEFAULT 70,
      max_attempts INTEGER NOT NULL DEFAULT 3,
      status TEXT NOT NULL DEFAULT 'PUBLISHED',
      deadline TIMESTAMP,
      created_by TEXT NOT NULL REFERENCES users(id),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS assessment_questions (
      id TEXT PRIMARY KEY,
      assessment_id TEXT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
      question_text TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0,
      explanation TEXT,
      points INTEGER DEFAULT 1
    );`,

    `CREATE TABLE IF NOT EXISTS assessment_options (
      id TEXT PRIMARY KEY,
      question_id TEXT NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
      option_text TEXT NOT NULL,
      is_correct BOOLEAN NOT NULL DEFAULT FALSE,
      order_index INTEGER NOT NULL DEFAULT 0
    );`,

    `CREATE TABLE IF NOT EXISTS assessment_attempts (
      id TEXT PRIMARY KEY,
      assessment_id TEXT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
      trainee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      attempt_number INTEGER NOT NULL DEFAULT 1,
      started_at TIMESTAMP NOT NULL DEFAULT NOW(),
      submitted_at TIMESTAMP,
      score_percentage INTEGER,
      is_passed BOOLEAN,
      total_questions INTEGER NOT NULL DEFAULT 0,
      correct_answers INTEGER NOT NULL DEFAULT 0,
      user_answers TEXT
    );`,

    `CREATE TABLE IF NOT EXISTS competencies (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS trainee_competencies (
      id TEXT PRIMARY KEY,
      trainee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      competency_id TEXT NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
      current_level TEXT NOT NULL DEFAULT 'BEGINNER',
      target_level TEXT NOT NULL DEFAULT 'ADVANCED',
      last_assessed_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(trainee_id, competency_id)
    );`,

    `CREATE TABLE IF NOT EXISTS course_competencies (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      competency_id TEXT NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
      level_provided TEXT NOT NULL DEFAULT 'INTERMEDIATE',
      UNIQUE(course_id, competency_id)
    );`,

    `CREATE TABLE IF NOT EXISTS trainer_competencies (
      id TEXT PRIMARY KEY,
      trainer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      competency_id TEXT NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
      expertise_level TEXT NOT NULL DEFAULT 'EXPERT',
      UNIQUE(trainer_id, competency_id)
    );`,

    `CREATE TABLE IF NOT EXISTS certificates (
      id TEXT PRIMARY KEY,
      certificate_number TEXT NOT NULL UNIQUE,
      trainee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      trainer_id TEXT NOT NULL REFERENCES users(id),
      issuing_organization TEXT NOT NULL DEFAULT 'Capacity Connect',
      issue_date TIMESTAMP NOT NULL DEFAULT NOW(),
      expiry_date TIMESTAMP,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      revocation_reason TEXT,
      revoked_at TIMESTAMP,
      revoked_by TEXT REFERENCES users(id),
      verification_url TEXT NOT NULL,
      qr_code_data TEXT,
      UNIQUE(trainee_id, course_id)
    );`,

    `CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'GENERAL',
      status TEXT NOT NULL DEFAULT 'PUBLISHED',
      author_id TEXT NOT NULL REFERENCES users(id),
      published_at TIMESTAMP DEFAULT NOW(),
      expires_at TIMESTAMP,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'Award',
      criteria TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'MILESTONE',
      created_at TIMESTAMP DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS trainee_achievements (
      id TEXT PRIMARY KEY,
      trainee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      achievement_id TEXT NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
      earned_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(trainee_id, achievement_id)
    );`,

    `CREATE TABLE IF NOT EXISTS learning_activity (
      id TEXT PRIMARY KEY,
      trainee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      activity_date TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 0,
      activity_type TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'INFO',
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      link_url TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS course_feedback (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      trainee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL,
      comment TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS course_discussions (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      parent_id TEXT,
      content TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT NOT NULL,
      actor_email TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT,
      ip_address TEXT,
      metadata TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS guidance_providers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      title TEXT NOT NULL,
      expertise TEXT NOT NULL,
      department TEXT DEFAULT 'General',
      bio TEXT,
      avatar_url TEXT,
      availability TEXT DEFAULT 'Mon-Fri 9:00 AM - 5:00 PM EST',
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      created_by TEXT REFERENCES users(id),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS trainer_ratings (
      id TEXT PRIMARY KEY,
      trainer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      trainee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
      rating INTEGER NOT NULL,
      communication_rating INTEGER DEFAULT 5,
      knowledge_rating INTEGER DEFAULT 5,
      support_rating INTEGER DEFAULT 5,
      comment TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS lecture_ratings (
      id TEXT PRIMARY KEY,
      module_id TEXT NOT NULL REFERENCES course_modules(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      trainee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL,
      clarity_rating INTEGER DEFAULT 5,
      pace_rating INTEGER DEFAULT 5,
      comment TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS doubts (
      id TEXT PRIMARY KEY,
      trainee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      target_type TEXT NOT NULL DEFAULT 'TRAINER',
      trainer_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      guidance_provider_id TEXT REFERENCES guidance_providers(id) ON DELETE SET NULL,
      course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
      module_id TEXT REFERENCES course_modules(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'NORMAL',
      status TEXT NOT NULL DEFAULT 'OPEN',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS doubt_replies (
      id TEXT PRIMARY KEY,
      doubt_id TEXT NOT NULL REFERENCES doubts(id) ON DELETE CASCADE,
      author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      author_name TEXT NOT NULL,
      author_role TEXT NOT NULL,
      content TEXT NOT NULL,
      is_solution BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS trainee_learning_milestones (
      id TEXT PRIMARY KEY,
      trainee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      milestone_index INTEGER NOT NULL,
      phase TEXT NOT NULL DEFAULT 'FOUNDATION',
      title TEXT NOT NULL,
      description TEXT,
      competency_id TEXT REFERENCES competencies(id) ON DELETE SET NULL,
      course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
      estimated_hours INTEGER DEFAULT 10,
      is_completed BOOLEAN NOT NULL DEFAULT FALSE,
      completed_at TIMESTAMP,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS trainee_saved_learning_paths (
      id TEXT PRIMARY KEY,
      trainee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      target_role TEXT,
      pace TEXT DEFAULT 'BALANCED',
      weekly_hours INTEGER DEFAULT 10,
      pedagogical_rationale TEXT,
      summary TEXT,
      curriculum_sequence TEXT NOT NULL,
      generated_by TEXT NOT NULL DEFAULT 'gemini_ai',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`,

    `CREATE TABLE IF NOT EXISTS user_badges (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      badge_id TEXT NOT NULL,
      unlocked_at TIMESTAMP NOT NULL DEFAULT NOW(),
      progress INTEGER NOT NULL DEFAULT 100,
      milestone_context TEXT,
      verification_hash TEXT NOT NULL
    );`
  ];

  for (const statement of ddlStatements) {
    try {
      await executeRawSql(statement);
    } catch (err) {
      console.error('Error executing DDL statement:', err);
    }
  }

  // Create useful indexes for queries
  const indexStatements = [
    `CREATE INDEX IF NOT EXISTS idx_users_role_status ON users(role, status);`,
    `CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(status);`,
    `CREATE INDEX IF NOT EXISTS idx_enrollments_trainee ON course_enrollments(trainee_id);`,
    `CREATE INDEX IF NOT EXISTS idx_assessments_course ON assessments(course_id);`,
    `CREATE INDEX IF NOT EXISTS idx_activity_trainee_date ON learning_activity(trainee_id, activity_date);`,
    `CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_logs(actor_id);`,
    `CREATE INDEX IF NOT EXISTS idx_trainer_ratings_trainer ON trainer_ratings(trainer_id);`,
    `CREATE INDEX IF NOT EXISTS idx_lecture_ratings_module ON lecture_ratings(module_id);`,
    `CREATE INDEX IF NOT EXISTS idx_doubts_trainee ON doubts(trainee_id);`,
    `CREATE INDEX IF NOT EXISTS idx_doubts_trainer ON doubts(trainer_id);`,
    `CREATE INDEX IF NOT EXISTS idx_doubts_provider ON doubts(guidance_provider_id);`,
    `CREATE INDEX IF NOT EXISTS idx_doubt_replies_doubt ON doubt_replies(doubt_id);`,
    `CREATE INDEX IF NOT EXISTS idx_learning_milestones_trainee ON trainee_learning_milestones(trainee_id);`,
    `CREATE INDEX IF NOT EXISTS idx_user_badges_user ON user_badges(user_id);`,
  ];

  for (const idx of indexStatements) {
    try {
      await executeRawSql(idx);
    } catch (e) {
      // index might already exist
    }
  }

  console.log('Database initialization complete.');
}
