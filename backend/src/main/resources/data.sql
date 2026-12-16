INSERT INTO plans (id, name, monthly_fee, enrollment_fee, min_subjects) VALUES
  ('primary', 'Ensino Primário', 40000.00, 5000.00, 0),
  ('secondary', 'Ensino Secundário', 50000.00, 5000.00, 3),
  ('english', 'Aulas de Inglês', 45000.00, 5000.00, 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO subjects (id, name) VALUES
  ('math', 'Matemática'),
  ('physics', 'Física'),
  ('chemistry', 'Química'),
  ('portuguese', 'Português'),
  ('english', 'Inglês')
ON CONFLICT (id) DO NOTHING;

INSERT INTO users (id, name, email, password_hash, phone, role) VALUES
  (1, 'Luminar Admin', 'admin@luminar.ao', 'admin123', '', 'admin'),
  (2, 'Ana Costa', 'tutor@luminar.ao', 'tutor123', '924111222', 'tutor'),
  (3, 'Maria Silva', 'parent@luminar.ao', 'parent123', '923000000', 'parent')
ON CONFLICT (email) DO NOTHING;

INSERT INTO tutor_profiles (id, user_id, active, qualification) VALUES
  (1, 2, TRUE, 'Licenciatura em Ensino')
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO tutor_plans (tutor_id, plan_id) VALUES
  (1, 'primary'),
  (1, 'secondary'),
  (1, 'english')
ON CONFLICT DO NOTHING;

INSERT INTO children (id, parent_id, name, age, school_year) VALUES
  (1, 3, 'Pedro Silva', 9, '4')
ON CONFLICT DO NOTHING;

INSERT INTO enrollment_requests (id, child_id, parent_id, tutor_id, plan_id, days_csv, start_time, address, status) VALUES
  (1, 1, 3, 1, 'primary', 'mon,wed,fri', '14:00', 'Talatona, Rua 4, Casa 12', 'active')
ON CONFLICT DO NOTHING;

INSERT INTO payments (id, request_id, child_id, parent_id, type, expected_amount, paid_amount, payment_month, ref_code, status, submitted_at) VALUES
  (1, 1, 1, 3, 'enrollment', 5000.00, 5000.00, '2026-12', 'TRF-2026-001', 'paid', CURRENT_TIMESTAMP),
  (2, 1, 1, 3, 'monthly', 40000.00, NULL, '2026-12', '', 'due', NULL)
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1));
SELECT setval(pg_get_serial_sequence('tutor_profiles', 'id'), COALESCE((SELECT MAX(id) FROM tutor_profiles), 1));
SELECT setval(pg_get_serial_sequence('children', 'id'), COALESCE((SELECT MAX(id) FROM children), 1));
SELECT setval(pg_get_serial_sequence('enrollment_requests', 'id'), COALESCE((SELECT MAX(id) FROM enrollment_requests), 1));
SELECT setval(pg_get_serial_sequence('payments', 'id'), COALESCE((SELECT MAX(id) FROM payments), 1));
