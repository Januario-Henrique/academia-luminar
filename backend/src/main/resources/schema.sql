CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    role VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS tutor_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    qualification VARCHAR(150)
);

CREATE TABLE IF NOT EXISTS plans (
    id VARCHAR(30) PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    monthly_fee NUMERIC(12, 2) NOT NULL,
    enrollment_fee NUMERIC(12, 2) NOT NULL,
    min_subjects INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS subjects (
    id VARCHAR(30) PRIMARY KEY,
    name VARCHAR(80) NOT NULL
);

CREATE TABLE IF NOT EXISTS tutor_plans (
    tutor_id BIGINT NOT NULL REFERENCES tutor_profiles(id) ON DELETE CASCADE,
    plan_id VARCHAR(30) NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
    PRIMARY KEY (tutor_id, plan_id)
);

CREATE TABLE IF NOT EXISTS children (
    id BIGSERIAL PRIMARY KEY,
    parent_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(120) NOT NULL,
    age INT NOT NULL,
    school_year VARCHAR(30) NOT NULL
);

CREATE TABLE IF NOT EXISTS enrollment_requests (
    id BIGSERIAL PRIMARY KEY,
    child_id BIGINT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    parent_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tutor_id BIGINT REFERENCES tutor_profiles(id) ON DELETE SET NULL,
    plan_id VARCHAR(30) NOT NULL REFERENCES plans(id),
    days_csv VARCHAR(60) NOT NULL,
    start_time VARCHAR(10) NOT NULL,
    address VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS request_subjects (
    request_id BIGINT NOT NULL REFERENCES enrollment_requests(id) ON DELETE CASCADE,
    subject_id VARCHAR(30) NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    PRIMARY KEY (request_id, subject_id)
);

CREATE TABLE IF NOT EXISTS payments (
    id BIGSERIAL PRIMARY KEY,
    request_id BIGINT REFERENCES enrollment_requests(id) ON DELETE SET NULL,
    child_id BIGINT REFERENCES children(id) ON DELETE SET NULL,
    parent_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL,
    expected_amount NUMERIC(12, 2) NOT NULL,
    paid_amount NUMERIC(12, 2),
    payment_month VARCHAR(7),
    ref_code VARCHAR(80),
    proof_name VARCHAR(255),
    proof_type VARCHAR(100),
    proof_data TEXT,
    status VARCHAR(20) NOT NULL,
    rejection_reason VARCHAR(255),
    submitted_at TIMESTAMP,
    reviewed_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS lesson_sessions (
    id BIGSERIAL PRIMARY KEY,
    request_id BIGINT NOT NULL REFERENCES enrollment_requests(id) ON DELETE CASCADE,
    tutor_id BIGINT NOT NULL REFERENCES tutor_profiles(id) ON DELETE CASCADE,
    lesson_date DATE NOT NULL,
    note TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS lesson_cancellations (
    id BIGSERIAL PRIMARY KEY,
    request_id BIGINT NOT NULL REFERENCES enrollment_requests(id) ON DELETE CASCADE,
    tutor_id BIGINT NOT NULL REFERENCES tutor_profiles(id) ON DELETE CASCADE,
    parent_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    child_id BIGINT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    lesson_date DATE NOT NULL,
    lesson_time VARCHAR(10) NOT NULL,
    address VARCHAR(255) NOT NULL,
    reason VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
