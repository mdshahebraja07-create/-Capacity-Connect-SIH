import { executeRawSql, initDatabase } from '../db/index.ts';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

export async function seedDevelopmentData() {
  await initDatabase();

  console.log('Seeding initial development competencies, courses, and sample data...');

  // 1. Competencies
  const competencyList = [
    {
      id: 'comp_cloud_arch',
      code: 'CC-TECH-01',
      name: 'Cloud Infrastructure & Architecture',
      category: 'Technical',
      description: 'Designing resilient, scalable, and secure enterprise cloud environments and microservices.'
    },
    {
      id: 'comp_data_gov',
      code: 'CC-COMP-02',
      name: 'Data Governance & Regulatory Compliance',
      category: 'Compliance',
      description: 'Implementing GDPR/HIPAA standards, organizational data privacy frameworks, and security auditing.'
    },
    {
      id: 'comp_agile_lead',
      code: 'CC-LEAD-03',
      name: 'Agile Delivery & Technical Leadership',
      category: 'Leadership',
      description: 'Mentoring engineering teams, sprint planning, continuous delivery, and stakeholder alignment.'
    },
    {
      id: 'comp_ai_ops',
      code: 'CC-DIGI-04',
      name: 'AI-Assisted Operations & Analytics',
      category: 'Digital Literacy',
      description: 'Leveraging modern LLM integrations, predictive diagnostics, and automated workflows in operational pipelines.'
    },
    {
      id: 'comp_devops_ci',
      code: 'CC-OPER-05',
      name: 'CI/CD Pipeline Automation & Reliability',
      category: 'Operational',
      description: 'Building continuous integration/deployment automation, monitoring, incident management, and site reliability.'
    }
  ];

  for (const c of competencyList) {
    await executeRawSql(
      `INSERT INTO competencies (id, name, code, category, description, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (id) DO NOTHING`,
      [c.id, c.name, c.code, c.category, c.description]
    );
  }

  // 2. Sample Trainer: Dr. Elena Rostova
  const trainerSalt = await bcrypt.genSalt(10);
  const trainerPassHash = await bcrypt.hash('Trainer#Secure2026', trainerSalt);
  const trainerId = 'usr_trainer_elena';

  await executeRawSql(
    `INSERT INTO users (
      id, email, password_hash, role, status, is_email_verified,
      full_name, phone, location, bio, qualifications, education, work_experience,
      expertise, subjects, years_experience, organization, department, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, NOW(), NOW())
    ON CONFLICT (id) DO NOTHING`,
    [
      trainerId,
      'elena.trainer@capacityconnect.org',
      trainerPassHash,
      'TRAINER',
      'APPROVED', // approved trainer
      true,
      'Dr. Elena Rostova',
      '+1 (555) 234-8901',
      'San Francisco, CA',
      'Distinguished Cloud Architect & Systems Researcher with 14+ years designing fault-tolerant distributed infrastructure.',
      'Ph.D. in Computer Science, AWS Certified Solutions Architect Professional, TOGAF 9 Certified',
      'Stanford University (Ph.D. CS), UC Berkeley (B.S. EECS)',
      'Principal Architect at Global Tech Systems (2018-2025); Senior Distributed Systems Lead at CloudCore (2012-2018)',
      'Enterprise Cloud Migration, Distributed Systems, Scalability Engineering',
      JSON.stringify(['Cloud Architecture', 'High Availability Systems', 'Kubernetes Ecosystem']),
      14,
      'Capacity Connect Hub',
      'Engineering & Cloud Services'
    ]
  );

  // Sample Pending Trainer for Admin Approval testing: Marcus Vance
  const pendingTrainerSalt = await bcrypt.genSalt(10);
  const pendingTrainerPassHash = await bcrypt.hash('PendingTrainer#2026', pendingTrainerSalt);
  const pendingTrainerId = 'usr_trainer_marcus';

  await executeRawSql(
    `INSERT INTO users (
      id, email, password_hash, role, status, is_email_verified,
      full_name, phone, location, bio, qualifications, education, work_experience,
      expertise, subjects, years_experience, organization, department, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, NOW(), NOW())
    ON CONFLICT (id) DO NOTHING`,
    [
      pendingTrainerId,
      'marcus.vance@capacityconnect.org',
      pendingTrainerPassHash,
      'TRAINER',
      'PENDING', // pending admin review
      true,
      'Marcus Vance',
      '+1 (555) 987-6543',
      'Chicago, IL',
      'Senior Cybersecurity Analyst and Regulatory Auditor specializing in SOC2, ISO27001, and Zero Trust implementations.',
      'CISSP, CISA, ISO/IEC 27001 Lead Auditor',
      'University of Illinois Urbana-Champaign (M.S. Information Security)',
      'Lead Security Auditor at Horizon CyberDefense (2020-Present)',
      'Information Security Auditing, Zero Trust Architecture, Incident Response',
      JSON.stringify(['Cybersecurity Compliance', 'Threat Modeling', 'Zero Trust Architecture']),
      9,
      'Capacity Connect Hub',
      'Security & Risk Management'
    ]
  );

  // 3. Sample Trainee: Jordan Rivera
  const traineeSalt = await bcrypt.genSalt(10);
  const traineePassHash = await bcrypt.hash('Trainee#Secure2026', traineeSalt);
  const traineeId = 'usr_trainee_jordan';

  await executeRawSql(
    `INSERT INTO users (
      id, email, password_hash, role, status, is_email_verified,
      full_name, phone, location, bio, qualifications, education, work_experience,
      skills, interests, career_goals, organization, department, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, NOW(), NOW())
    ON CONFLICT (id) DO NOTHING`,
    [
      traineeId,
      'jordan.trainee@capacityconnect.org',
      traineePassHash,
      'TRAINEE',
      'APPROVED',
      true,
      'Jordan Rivera',
      '+1 (555) 456-7890',
      'Austin, TX',
      'Associate Systems Engineer eager to master cloud orchestration and enterprise security standards.',
      'AWS Cloud Practitioner, CompTIA Security+',
      'University of Texas at Austin (B.S. Information Technology, 2024)',
      'Junior Systems Administrator at Apex Solutions (2024-Present)',
      JSON.stringify(['Linux Administration', 'Docker Basics', 'Python Scripting', 'Networking Fundamentals']),
      'Cloud Architecture, Microservices, Infrastructure as Code',
      'Advance to Senior Cloud Solutions Architect within 2 years',
      'Capacity Connect Hub',
      'Platform Operations'
    ]
  );

  // Link Trainee Competencies with baseline assessment
  await executeRawSql(
    `INSERT INTO trainee_competencies (id, trainee_id, competency_id, current_level, target_level, last_assessed_at)
     VALUES 
      ('tc_1', $1, 'comp_cloud_arch', 'BEGINNER', 'ADVANCED', NOW()),
      ('tc_2', $1, 'comp_data_gov', 'BEGINNER', 'INTERMEDIATE', NOW()),
      ('tc_3', $1, 'comp_devops_ci', 'INTERMEDIATE', 'ADVANCED', NOW())
     ON CONFLICT (trainee_id, competency_id) DO NOTHING`,
    [traineeId]
  );

  // Link Trainer Competencies
  await executeRawSql(
    `INSERT INTO trainer_competencies (id, trainer_id, competency_id, expertise_level)
     VALUES
      ('trc_1', $1, 'comp_cloud_arch', 'EXPERT'),
      ('trc_2', $1, 'comp_devops_ci', 'EXPERT'),
      ('trc_3', $1, 'comp_ai_ops', 'ADVANCED')
     ON CONFLICT (trainer_id, competency_id) DO NOTHING`,
    [trainerId]
  );

  // 4. Sample Course: Enterprise Cloud Architecture & Resilient Systems
  const courseId = 'course_cloud_arch_101';
  await executeRawSql(
    `INSERT INTO courses (
      id, title, description, category, subject, difficulty, trainer_id,
      duration, objectives, prerequisites, thumbnail_url, status, organization, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW())
    ON CONFLICT (id) DO NOTHING`,
    [
      courseId,
      'Enterprise Cloud Architecture & Resilient Systems',
      'Master the principles of designing high-availability, multi-region cloud workloads with zero single points of failure, automated failover, and zero-trust security postures.',
      'Cloud & Infrastructure',
      'Distributed Systems Architecture',
      'INTERMEDIATE',
      trainerId,
      '6 Weeks (24 Total Hours)',
      '1. Architect multi-tier fault-tolerant topologies.\n2. Implement infrastructure-as-code automation.\n3. Enforce latency budgets and disaster recovery RTO/RPO limits.',
      'Basic knowledge of Linux networking and containerization concepts.',
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
      'PUBLISHED',
      'Capacity Connect Hub'
    ]
  );

  // Course Competency Mapping
  await executeRawSql(
    `INSERT INTO course_competencies (id, course_id, competency_id, level_provided)
     VALUES 
      ('cc_1', $1, 'comp_cloud_arch', 'ADVANCED'),
      ('cc_2', $1, 'comp_devops_ci', 'INTERMEDIATE')
     ON CONFLICT (course_id, competency_id) DO NOTHING`,
    [courseId]
  );

  // Course Modules
  const modules = [
    {
      id: 'mod_1',
      title: 'Module 1: Foundations of Fault-Tolerant Distributed Architecture',
      description: 'Understanding CAP theorem, blast radius minimization, and cross-zone replication models.',
      orderIndex: 0,
      objectives: 'Design decoupled stateless services with stateful persistent backings.',
      content: `# Module 1: Foundations of Fault-Tolerant Distributed Architecture\n\n### Core Tenets of Resilient Systems\n1. **Stateless Compute**: Ensure compute workers store no local session state.\n2. **Blast Radius Isolation**: Partition services into independent failure domains.\n3. **Circuit Breakers & Retries with Exponential Backoff**: Prevent cascading cascading failures.\n\n### Architecture Blueprint\nDeploy active-active load balancers spanning redundant availability zones with health probes.`,
      durationMinutes: 45
    },
    {
      id: 'mod_2',
      title: 'Module 2: Infrastructure as Code & Immutable Deployments',
      description: 'Automating declarative infrastructure templates and blue/green deployment pipelines.',
      orderIndex: 1,
      objectives: 'Construct declarative infrastructure specs and automated rollback validation tests.',
      content: `# Module 2: Infrastructure as Code & Immutable Deployments\n\n### Principles of Declarative Systems\n- Every server and resource definition lives in source control.\n- Avoid manual modifications in production.\n- Automated canary deployments test new revisions against 5% of traffic before rolling promotion.`,
      durationMinutes: 60
    },
    {
      id: 'mod_3',
      title: 'Module 3: Observability, SRE Metrics & Incident Response',
      description: 'Configuring SLIs, SLOs, distributed tracing, and automated remediation runbooks.',
      orderIndex: 2,
      objectives: 'Establish p99 latency alerts, golden telemetry signals, and automated runbook triggers.',
      content: `# Module 3: Observability & SRE Metrics\n\n### The Four Golden Signals\n1. **Latency**: Time to service a request.\n2. **Traffic**: Demand placed on system (RPS).\n3. **Errors**: Rate of failed requests.\n4. **Saturation**: Fraction of memory/CPU/IO capacity consumed.`,
      durationMinutes: 50
    }
  ];

  for (const m of modules) {
    await executeRawSql(
      `INSERT INTO course_modules (id, course_id, title, description, order_index, learning_objectives, content, duration_minutes, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       ON CONFLICT (id) DO NOTHING`,
      [m.id, courseId, m.title, m.description, m.orderIndex, m.objectives, m.content, m.durationMinutes]
    );
  }

  // Pre-Test Assessment for Course
  const preTestId = 'assess_cloud_pretest';
  await executeRawSql(
    `INSERT INTO assessments (id, course_id, title, description, type, time_limit_minutes, pass_percentage, max_attempts, status, created_by, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
     ON CONFLICT (id) DO NOTHING`,
    [
      preTestId,
      courseId,
      'Pre-Training Baseline: Cloud Infrastructure Competency Test',
      'Diagnostic assessment to benchmark baseline technical capability before beginning instructional modules.',
      'PRE_TEST',
      20,
      60,
      2,
      'PUBLISHED',
      trainerId
    ]
  );

  // Post-Test Assessment for Course
  const postTestId = 'assess_cloud_posttest';
  await executeRawSql(
    `INSERT INTO assessments (id, course_id, title, description, type, time_limit_minutes, pass_percentage, max_attempts, status, created_by, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
     ON CONFLICT (id) DO NOTHING`,
    [
      postTestId,
      courseId,
      'Post-Training Competency Certification Examination',
      'Final rigorous comprehensive assessment required for professional certificate issuance and competency upgrade.',
      'POST_TEST',
      30,
      75,
      3,
      'PUBLISHED',
      trainerId
    ]
  );

  // Add questions for Post-Test
  const questions = [
    {
      id: 'q_1',
      text: 'When architecting for High Availability across multiple Availability Zones, which strategy best mitigates the impact of a single zone failure?',
      explanation: 'Distributing stateless compute across independent zones behind a health-checked load balancer ensures automatic traffic diversion.',
      options: [
        { text: 'Deploying all compute nodes in a single high-spec server within Zone A', isCorrect: false },
        { text: 'Distributing stateless microservices evenly across multiple zones with automatic health check failover', isCorrect: true },
        { text: 'Disabling cross-zone replication to minimize latency overheads', isCorrect: false },
        { text: 'Running manual failover scripts when a downtime alert is received', isCorrect: false }
      ]
    },
    {
      id: 'q_2',
      text: 'What is the primary operational objective of implementing a Circuit Breaker pattern in distributed microservices?',
      explanation: 'Circuit breakers prevent cascading outages by failing fast when a downstream dependency is degraded, giving it time to recover.',
      options: [
        { text: 'Preventing cascading failures by halting calls to a failing downstream service before thread exhaustion occurs', isCorrect: true },
        { text: 'Encrypting database passwords inside container environment variables', isCorrect: false },
        { text: 'Compressing JSON payloads across internal service mesh endpoints', isCorrect: false },
        { text: 'Replacing relational schemas with key-value memory caches permanently', isCorrect: false }
      ]
    },
    {
      id: 'q_3',
      text: 'In Site Reliability Engineering (SRE), what does the "Error Budget" represent?',
      explanation: 'An Error Budget is 100% minus the SLO (Service Level Objective), representing the acceptable level of unreliability a service can tolerate.',
      options: [
        { text: 'The financial penalty charged to customers when an SLA is breached', isCorrect: false },
        { text: 'The allowable margin of unreliability (100% - SLO) that teams can burn on feature velocity and changes', isCorrect: true },
        { text: 'The hardware cost allocated to replace failed disk drives in a data center', isCorrect: false },
        { text: 'The maximum number of bug reports QA engineers can file per sprint', isCorrect: false }
      ]
    },
    {
      id: 'q_4',
      text: 'Which deployment technique routes 5-10% of real production traffic to a newly deployed revision to measure error rates before full rollout?',
      explanation: 'Canary deployments safely introduce new versions to a subset of real users to validate system stability.',
      options: [
        { text: 'Big Bang Deployment', isCorrect: false },
        { text: 'Canary Deployment', isCorrect: true },
        { text: 'Shadow Copying', isCorrect: false },
        { text: 'In-Place Overwrite', isCorrect: false }
      ]
    }
  ];

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    await executeRawSql(
      `INSERT INTO assessment_questions (id, assessment_id, question_text, order_index, explanation, points)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO NOTHING`,
      [q.id, postTestId, q.text, i, q.explanation, 1]
    );

    for (let j = 0; j < q.options.length; j++) {
      const opt = q.options[j];
      await executeRawSql(
        `INSERT INTO assessment_options (id, question_id, option_text, is_correct, order_index)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING`,
        [`opt_${q.id}_${j}`, q.id, opt.text, opt.isCorrect, j]
      );
    }
  }

  // Pre-test questions
  const preQuestions = [
    {
      id: 'pre_q_1',
      text: 'What does "stateless architecture" mean for web tier servers?',
      explanation: 'Stateless servers store client session state externally in shared stores (e.g. databases/caches) rather than local memory.',
      options: [
        { text: 'Servers do not persist client session state locally and any server can handle any request', isCorrect: true },
        { text: 'Servers never communicate with any database', isCorrect: false },
        { text: 'Servers run without an operating system', isCorrect: false },
        { text: 'Servers only operate during daylight business hours', isCorrect: false }
      ]
    },
    {
      id: 'pre_q_2',
      text: 'Which metric measures the maximum acceptable data loss in disaster recovery planning?',
      explanation: 'Recovery Point Objective (RPO) is the maximum age of files or transactions that must be recovered for normal operations.',
      options: [
        { text: 'Recovery Time Objective (RTO)', isCorrect: false },
        { text: 'Recovery Point Objective (RPO)', isCorrect: true },
        { text: 'Mean Time to Detect (MTTD)', isCorrect: false },
        { text: 'Service Level Agreement (SLA)', isCorrect: false }
      ]
    }
  ];

  for (let i = 0; i < preQuestions.length; i++) {
    const q = preQuestions[i];
    await executeRawSql(
      `INSERT INTO assessment_questions (id, assessment_id, question_text, order_index, explanation, points)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO NOTHING`,
      [q.id, preTestId, q.text, i, q.explanation, 1]
    );

    for (let j = 0; j < q.options.length; j++) {
      const opt = q.options[j];
      await executeRawSql(
        `INSERT INTO assessment_options (id, question_id, option_text, is_correct, order_index)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING`,
        [`pre_opt_${q.id}_${j}`, q.id, opt.text, opt.isCorrect, j]
      );
    }
  }

  // Sample Resources in Trainer Resource Library
  await executeRawSql(
    `INSERT INTO resources (
      id, title, description, trainer_id, course_id, module_id,
      file_type, file_size, file_name, storage_path, version, is_active, visibility, created_at
    ) VALUES 
    (
      'res_blueprint_pdf',
      'Enterprise Multi-Region Cloud Architecture Blueprint (PDF)',
      'Reference architectural schematics, network CIDR partitions, and security group zoning guidelines.',
      $1, $2, 'mod_1',
      'pdf', 2450000, 'Cloud_Architecture_Blueprint_v2.pdf',
      '/uploads/resources/Cloud_Architecture_Blueprint_v2.pdf',
      2, TRUE, 'COURSE_ONLY', NOW()
    ),
    (
      'res_iac_templates',
      'Production Terraform & Kubernetes Manifest Bundle',
      'Complete tested production modules for multi-AZ clusters with automated ingress routing.',
      $1, $2, 'mod_2',
      'document', 1180000, 'K8s_Terraform_Production_Bundle.zip',
      '/uploads/resources/K8s_Terraform_Production_Bundle.zip',
      1, TRUE, 'COURSE_ONLY', NOW()
    )
    ON CONFLICT (id) DO NOTHING`,
    [trainerId, courseId]
  );

  // Sample Announcements
  await executeRawSql(
    `INSERT INTO announcements (id, title, content, category, status, author_id, published_at, created_at)
     VALUES 
     (
       'ann_q3_milestone',
       'Capacity Connect Q3 Organizational Upskilling Initiative Launched',
       'We are proud to introduce comprehensive enterprise competency frameworks across Technical Architecture, Compliance, and Leadership. Enroll in newly verified tracks today to grow your digital credentials.',
       'GENERAL', 'PUBLISHED', $1, NOW(), NOW()
     ),
     (
       'ann_new_cloud_course',
       'New Course: Enterprise Cloud Architecture & Resilient Systems Now Open',
       'Led by Dr. Elena Rostova, this hands-on course equips engineers with the competencies needed to design zero-downtime distributed topologies.',
       'COURSE_LAUNCH', 'PUBLISHED', $1, NOW(), NOW()
     )
     ON CONFLICT (id) DO NOTHING`,
    [trainerId]
  );

  // Sample System Settings
  await executeRawSql(
    `INSERT INTO system_settings (key, value, updated_at)
     VALUES 
     ('trainer_approval_required', 'true', NOW()),
     ('trainee_approval_required', 'false', NOW()),
     ('organization_name', 'Capacity Connect Enterprise Hub', NOW()),
     ('allow_public_certificates', 'true', NOW())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    []
  );

  // 12. Guidance Providers (Admin Designated Mentors & Subject Matter Experts)
  await executeRawSql(
    `INSERT INTO guidance_providers (
       id, name, email, title, expertise, department, bio, avatar_url, availability, status, created_at, updated_at
     ) VALUES 
     (
       'gp_marcus_vance',
       'Dr. Marcus Vance',
       'marcus.vance@capacityconnect.org',
       'Principal Cloud Advisor & Career Mentor',
       'Distributed Cloud Topologies, AWS/GCP Multi-Region, SRE & Resilience',
       'Cloud Architecture & Infrastructure',
       'Over 16 years of hands-on cloud migration experience. Assists trainees in solving complex architectural challenges and cloud certification roadmaps.',
       'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
       'Mon, Wed, Fri 10:00 AM - 4:00 PM EST',
       'ACTIVE',
       NOW(), NOW()
     ),
     (
       'gp_priya_sharma',
       'Priya Sharma',
       'priya.sharma@capacityconnect.org',
       'AI Strategy Lead & Academic Guidance Counselor',
       'Generative AI Workflows, LLM Engineering, Data Ethics, Model Governance',
       'Data Science & Artificial Intelligence',
       'Specializes in helping trainees navigate AI-assisted workflows, machine learning pipeline doubts, and portfolio projects.',
       'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
       'Tue & Thu 1:00 PM - 6:00 PM EST (Live Chat + Booking)',
       'ACTIVE',
       NOW(), NOW()
     ),
     (
       'gp_carlos_mendez',
       'Carlos Mendez',
       'carlos.mendez@capacityconnect.org',
       'Enterprise Compliance & Security SME',
       'SOC2, HIPAA, Zero-Trust Infrastructure, Regulatory Governance',
       'Information Security & Risk Management',
       'Guidance counselor for trainees undertaking high-compliance engineering and security architecture evaluations.',
       'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
       'Mon - Fri 9:00 AM - 12:00 PM EST',
       'ACTIVE',
       NOW(), NOW()
     )
     ON CONFLICT (id) DO NOTHING`,
    []
  );

  // 13. Trainer Ratings for Dr. Elena Rostova
  await executeRawSql(
    `INSERT INTO trainer_ratings (id, trainer_id, trainee_id, course_id, rating, communication_rating, knowledge_rating, support_rating, comment, created_at)
     VALUES 
     (
       'tr_rate_01',
       '${trainerId}',
       '${traineeId}',
       '${courseId}',
       5, 5, 5, 5,
       'Dr. Elena is an outstanding instructor. Her practical insights into distributed cloud systems and real-world failure modes are second to none!',
       NOW()
     )
     ON CONFLICT (id) DO NOTHING`,
    []
  );

  // 14. Lecture Ratings for Course Modules
  await executeRawSql(
    `INSERT INTO lecture_ratings (id, module_id, course_id, trainee_id, rating, clarity_rating, pace_rating, comment, created_at)
     VALUES 
     (
       'lr_mod_01',
       'mod_01',
       '${courseId}',
       '${traineeId}',
       5, 5, 4,
       'The deep dive into microservices patterns was super engaging. Clear diagrams and actionable architectural heuristics.',
       NOW()
     )
     ON CONFLICT (id) DO NOTHING`,
    []
  );

  // 15. Sample Doubt Discussion
  await executeRawSql(
    `INSERT INTO doubts (
       id, trainee_id, target_type, trainer_id, guidance_provider_id, course_id, module_id,
       title, description, priority, status, created_at, updated_at
     ) VALUES 
     (
       'doubt_sample_01',
       '${traineeId}',
       'TRAINER',
       '${trainerId}',
       NULL,
       '${courseId}',
       'mod_01',
       'Handling eventual consistency across multi-region DynamoDB & Postgres replicas',
       'During the failover exercise in Module 1, how should we handle read-after-write consistency windows when replicating state between US-East and EU-West regions without incurring high p99 latency spikes?',
       'NORMAL',
       'ANSWERED',
       NOW() - INTERVAL '2 hours',
       NOW()
     ),
     (
       'doubt_sample_02',
       '${traineeId}',
       'GUIDANCE_PROVIDER',
       NULL,
       'gp_priya_sharma',
       NULL,
       NULL,
       'Advice on choosing between AWS Solutions Architect vs CKA certification path',
       'I am currently working on closing my cloud architecture competency gaps. Based on my baseline assessment, would you recommend completing the Kubernetes CKA or the AWS Solutions Architect exam first?',
       'NORMAL',
       'OPEN',
       NOW() - INTERVAL '1 day',
       NOW()
     )
     ON CONFLICT (id) DO NOTHING`,
    []
  );

  // Sample Reply to doubt 01 from Dr. Elena
  await executeRawSql(
    `INSERT INTO doubt_replies (id, doubt_id, author_id, author_name, author_role, content, is_solution, created_at)
     VALUES 
     (
       'rep_sample_01',
       'doubt_sample_01',
       '${trainerId}',
       'Dr. Elena Rostova',
       'TRAINER',
       'Great question! For multi-region architectures where low latency is critical, prefer the Saga pattern with compensating transactions. You can route writes to the local primary region and use bounded staleness or read-your-own-writes session tokens for the client. We cover the full implementation blueprint in Module 3!',
       TRUE,
       NOW() - INTERVAL '1 hour'
     )
     ON CONFLICT (id) DO NOTHING`,
    []
  );

  console.log('Seed data successfully applied.');
}

if (process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js')) {
  seedDevelopmentData()
    .then(() => {
      console.log('Seed script finished successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Error running seed script:', err);
      process.exit(1);
    });
}
