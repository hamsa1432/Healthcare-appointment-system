-- Healthcare Appointment System — Seed Data
-- Run AFTER schema.sql

USE healthcare_appointment_system;

-- ============================================================
-- SEED: Admin User
-- Password: admin123  (bcrypt hash)
-- ============================================================
INSERT INTO users (name, email, password_hash, role) VALUES
('System Admin', 'admin@healthcare.com',
 '$2b$12$LJ3mFsVSjGNK0R1fHH0bLuFpXxjS9YzGHNQyGfMRMKqeNqh6JxLq2', 'admin');

-- ============================================================
-- SEED: Hospitals
-- ============================================================
INSERT INTO hospitals (name, address, phone, email) VALUES
('City General Hospital',    '123 Main Street, Downtown, NY 10001',       '(212) 555-0101', 'info@citygeneral.com'),
('Sunrise Medical Center',   '456 Oak Avenue, Midtown, NY 10018',         '(212) 555-0202', 'contact@sunrisemedical.com'),
('Green Valley Clinic',      '789 Pine Road, Uptown, NY 10029',           '(212) 555-0303', 'hello@greenvalley.com');

-- ============================================================
-- SEED: Doctor Users
-- Password for all: doctor123
-- ============================================================
INSERT INTO users (name, email, password_hash, role) VALUES
('Dr. Sarah Johnson',  'sarah.johnson@healthcare.com',
 '$2b$12$LJ3mFsVSjGNK0R1fHH0bLuFpXxjS9YzGHNQyGfMRMKqeNqh6JxLq2', 'doctor'),
('Dr. Michael Chen',   'michael.chen@healthcare.com',
 '$2b$12$LJ3mFsVSjGNK0R1fHH0bLuFpXxjS9YzGHNQyGfMRMKqeNqh6JxLq2', 'doctor'),
('Dr. Emily Williams', 'emily.williams@healthcare.com',
 '$2b$12$LJ3mFsVSjGNK0R1fHH0bLuFpXxjS9YzGHNQyGfMRMKqeNqh6JxLq2', 'doctor'),
('Dr. James Rodriguez','james.rodriguez@healthcare.com',
 '$2b$12$LJ3mFsVSjGNK0R1fHH0bLuFpXxjS9YzGHNQyGfMRMKqeNqh6JxLq2', 'doctor'),
('Dr. Lisa Patel',     'lisa.patel@healthcare.com',
 '$2b$12$LJ3mFsVSjGNK0R1fHH0bLuFpXxjS9YzGHNQyGfMRMKqeNqh6JxLq2', 'doctor');

-- ============================================================
-- SEED: Doctor Profiles
-- ============================================================
INSERT INTO doctors (user_id, specialization, qualification, experience, hospital_id, location, availability) VALUES
(2, 'Cardiology',    'MD, FACC',        15, 1, 'New York, NY',
 '{"monday": ["09:00","10:00","11:00","14:00","15:00"], "tuesday": ["09:00","10:00","11:00","14:00","15:00"], "wednesday": ["09:00","10:00","11:00"], "thursday": ["09:00","10:00","11:00","14:00","15:00"], "friday": ["09:00","10:00","11:00"]}'),

(3, 'Dermatology',   'MD, Board Certified', 10, 2, 'New York, NY',
 '{"monday": ["10:00","11:00","14:00","15:00","16:00"], "tuesday": ["10:00","11:00","14:00","15:00","16:00"], "wednesday": ["10:00","11:00","14:00"], "thursday": ["10:00","11:00","14:00","15:00","16:00"], "friday": ["10:00","11:00","14:00"]}'),

(4, 'Pediatrics',    'MD, FAAP',            12, 1, 'New York, NY',
 '{"monday": ["08:00","09:00","10:00","11:00","14:00","15:00"], "tuesday": ["08:00","09:00","10:00","11:00"], "wednesday": ["08:00","09:00","10:00","11:00","14:00","15:00"], "thursday": ["08:00","09:00","10:00","11:00"], "friday": ["08:00","09:00","10:00","11:00","14:00","15:00"]}'),

(5, 'Orthopedics',   'MD, Orthopedic Surgery', 20, 3, 'New York, NY',
 '{"monday": ["09:00","10:00","11:00"], "tuesday": ["09:00","10:00","11:00","14:00","15:00"], "wednesday": ["09:00","10:00","11:00"], "thursday": ["09:00","10:00","11:00","14:00","15:00"], "friday": ["09:00","10:00","11:00"]}'),

(6, 'Neurology',     'MD, PhD Neuroscience',  18, 2, 'New York, NY',
 '{"monday": ["10:00","11:00","14:00","15:00"], "tuesday": ["10:00","11:00","14:00","15:00"], "wednesday": ["10:00","11:00"], "thursday": ["10:00","11:00","14:00","15:00"], "friday": ["10:00","11:00","14:00","15:00"]}');

-- ============================================================
-- SEED: Patient Users
-- Password for all: patient123
-- ============================================================
INSERT INTO users (name, email, password_hash, role) VALUES
('Alice Brown',     'alice.brown@email.com',
 '$2b$12$LJ3mFsVSjGNK0R1fHH0bLuFpXxjS9YzGHNQyGfMRMKqeNqh6JxLq2', 'patient'),
('Bob Martinez',    'bob.martinez@email.com',
 '$2b$12$LJ3mFsVSjGNK0R1fHH0bLuFpXxjS9YzGHNQyGfMRMKqeNqh6JxLq2', 'patient'),
('Carol Davis',     'carol.davis@email.com',
 '$2b$12$LJ3mFsVSjGNK0R1fHH0bLuFpXxjS9YzGHNQyGfMRMKqeNqh6JxLq2', 'patient'),
('David Wilson',    'david.wilson@email.com',
 '$2b$12$LJ3mFsVSjGNK0R1fHH0bLuFpXxjS9YzGHNQyGfMRMKqeNqh6JxLq2', 'patient'),
('Eva Thompson',    'eva.thompson@email.com',
 '$2b$12$LJ3mFsVSjGNK0R1fHH0bLuFpXxjS9YzGHNQyGfMRMKqeNqh6JxLq2', 'patient');

-- ============================================================
-- SEED: Patient Profiles
-- ============================================================
INSERT INTO patients (user_id, phone, dob, gender, address, medical_history) VALUES
(7,  '(212) 555-1001', '1990-05-15', 'female', '100 Broadway, New York, NY 10005',     'Mild asthma, seasonal allergies'),
(8,  '(212) 555-1002', '1985-08-22', 'male',   '200 Park Avenue, New York, NY 10017',  'Type 2 diabetes, managed with medication'),
(9,  '(212) 555-1003', '1992-11-30', 'female', '300 Lexington Ave, New York, NY 10016', 'No significant medical history'),
(10, '(212) 555-1004', '1978-03-10', 'male',   '400 Madison Ave, New York, NY 10022',  'Hypertension, high cholesterol'),
(11, '(212) 555-1005', '1995-07-20', 'female', '500 Fifth Ave, New York, NY 10036',    'Migraine history');

-- ============================================================
-- SEED: Appointments (various statuses)
-- ============================================================
INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status, notes) VALUES
(1, 1, '2026-06-18', '09:00:00', 'approved',   'Annual cardiac checkup'),
(1, 2, '2026-06-20', '10:00:00', 'pending',    'Skin rash consultation'),
(2, 1, '2026-06-18', '10:00:00', 'approved',   'Follow-up for diabetes-related cardiac screening'),
(2, 3, '2026-06-19', '08:00:00', 'completed',  'Pediatric referral for child'),
(3, 4, '2026-06-22', '09:00:00', 'pending',    'Knee pain evaluation'),
(3, 5, '2026-06-23', '14:00:00', 'pending',    'Persistent headache consultation'),
(4, 1, '2026-06-17', '14:00:00', 'completed',  'Blood pressure monitoring'),
(4, 5, '2026-06-25', '10:00:00', 'approved',   'Neurological assessment'),
(5, 2, '2026-06-21', '14:00:00', 'cancelled',  'Acne treatment — cancelled by patient'),
(5, 3, '2026-06-24', '09:00:00', 'pending',    'Child vaccination appointment');
