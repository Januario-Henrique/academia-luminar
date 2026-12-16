-- ============================================================
-- Seed data for Academia Luminar
-- Idempotent: safe to run on every startup
-- ============================================================

-- ---------- USERS ----------
INSERT INTO users (name, email, password_hash, phone, role)
SELECT 'Luminar Admin', 'admin@luminar.ao', 'admin123', '900000001', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@luminar.ao');

INSERT INTO users (name, email, password_hash, phone, role)
SELECT 'Ana Costa', 'tutor@luminar.ao', 'tutor123', '924111222', 'tutor'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'tutor@luminar.ao');

INSERT INTO users (name, email, password_hash, phone, role)
SELECT 'Maria Silva', 'parent@luminar.ao', 'parent123', '923000000', 'parent'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'parent@luminar.ao');

-- ---------- PLANS (Kz, min_subjects=0 for primary/english) ----------
INSERT INTO plans (id, name, monthly_fee, enrollment_fee, min_subjects)
SELECT 'primary', 'Ensino Primário', 40000.00, 5000.00, 0
WHERE NOT EXISTS (SELECT 1 FROM plans WHERE id = 'primary');

INSERT INTO plans (id, name, monthly_fee, enrollment_fee, min_subjects)
SELECT 'secondary', 'Ensino Secundário', 50000.00, 5000.00, 3
WHERE NOT EXISTS (SELECT 1 FROM plans WHERE id = 'secondary');

INSERT INTO plans (id, name, monthly_fee, enrollment_fee, min_subjects)
SELECT 'english', 'Aulas de Inglês', 45000.00, 5000.00, 0
WHERE NOT EXISTS (SELECT 1 FROM plans WHERE id = 'english');

-- ---------- SUBJECTS ----------
INSERT INTO subjects (id, name)
SELECT 'math', 'Matemática'
WHERE NOT EXISTS (SELECT 1 FROM subjects WHERE id = 'math');

INSERT INTO subjects (id, name)
SELECT 'physics', 'Física'
WHERE NOT EXISTS (SELECT 1 FROM subjects WHERE id = 'physics');

INSERT INTO subjects (id, name)
SELECT 'chemistry', 'Química'
WHERE NOT EXISTS (SELECT 1 FROM subjects WHERE id = 'chemistry');

INSERT INTO subjects (id, name)
SELECT 'portuguese', 'Português'
WHERE NOT EXISTS (SELECT 1 FROM subjects WHERE id = 'portuguese');

INSERT INTO subjects (id, name)
SELECT 'english', 'Inglês'
WHERE NOT EXISTS (SELECT 1 FROM subjects WHERE id = 'english');

-- ---------- TUTOR PROFILE for tutor@luminar.ao ----------
INSERT INTO tutor_profiles (user_id, active, qualification)
SELECT u.id, TRUE, 'Licenciatura em Ensino'
FROM users u
WHERE u.email = 'tutor@luminar.ao'
  AND NOT EXISTS (SELECT 1 FROM tutor_profiles tp WHERE tp.user_id = u.id);

-- ---------- TUTOR PLANS (table: tutor_plans, column: tutor_id) ----------
INSERT INTO tutor_plans (tutor_id, plan_id)
SELECT tp.id, p.id
FROM tutor_profiles tp
JOIN users u ON u.id = tp.user_id
JOIN plans p ON p.id IN ('primary', 'secondary', 'english')
WHERE u.email = 'tutor@luminar.ao'
  AND NOT EXISTS (
      SELECT 1 FROM tutor_plans x
      WHERE x.tutor_id = tp.id AND x.plan_id = p.id
  );

-- ---------- DEMO STUDENT, ENROLLMENT & PAYMENTS ----------
INSERT INTO children (parent_id, name, age, school_year)
SELECT u.id, 'Pedro Silva', 9, '4'
FROM users u
WHERE u.email = 'parent@luminar.ao'
  AND NOT EXISTS (
      SELECT 1 FROM children c WHERE c.parent_id = u.id AND c.name = 'Pedro Silva'
  );

INSERT INTO enrollment_requests (child_id, parent_id, tutor_id, plan_id, days_csv, start_time, address, status, created_at)
SELECT c.id, p.id, tp.id, 'primary', 'mon,wed,fri', '14:00', 'Talatona, Rua 4, Casa 12', 'active', CURRENT_TIMESTAMP
FROM children c
JOIN users p ON p.id = c.parent_id
JOIN users tu ON tu.email = 'tutor@luminar.ao'
JOIN tutor_profiles tp ON tp.user_id = tu.id
WHERE p.email = 'parent@luminar.ao' AND c.name = 'Pedro Silva'
  AND NOT EXISTS (
      SELECT 1 FROM enrollment_requests er WHERE er.child_id = c.id AND er.plan_id = 'primary'
  );

INSERT INTO payments (request_id, child_id, parent_id, type, expected_amount, paid_amount, payment_month, ref_code, status, submitted_at)
SELECT er.id, er.child_id, er.parent_id, 'enrollment', 5000.00, 5000.00, TO_CHAR(CURRENT_DATE, 'YYYY-MM'), 'TRF-2026-001', 'paid', CURRENT_TIMESTAMP
FROM enrollment_requests er
JOIN users p ON p.id = er.parent_id
WHERE p.email = 'parent@luminar.ao' AND er.plan_id = 'primary'
  AND NOT EXISTS (
      SELECT 1 FROM payments pay WHERE pay.request_id = er.id AND pay.type = 'enrollment'
  );

INSERT INTO payments (request_id, child_id, parent_id, type, expected_amount, paid_amount, payment_month, ref_code, status)
SELECT er.id, er.child_id, er.parent_id, 'monthly', 40000.00, NULL, TO_CHAR(CURRENT_DATE, 'YYYY-MM'), '', 'due'
FROM enrollment_requests er
JOIN users p ON p.id = er.parent_id
WHERE p.email = 'parent@luminar.ao' AND er.plan_id = 'primary'
  AND NOT EXISTS (
      SELECT 1 FROM payments pay WHERE pay.request_id = er.id AND pay.type = 'monthly'
  );
