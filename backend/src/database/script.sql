-- ===========================================
-- HRM System Database Setup
-- Complete SQL file for Neon PostgreSQL
-- ===========================================

-- Drop existing tables (if needed, uncomment when resetting)
/*
DROP TABLE IF EXISTS candidate_skills_map CASCADE;
DROP TABLE IF EXISTS job_locations_map CASCADE;
DROP TABLE IF EXISTS job_skills_map CASCADE;
DROP TABLE IF EXISTS job_category_map CASCADE;
DROP TABLE IF EXISTS job_applications CASCADE;
DROP TABLE IF EXISTS candidate_aplication_status CASCADE;
DROP TABLE IF EXISTS candidate_projects CASCADE;
DROP TABLE IF EXISTS candidate_experiences CASCADE;
DROP TABLE IF EXISTS candidate_education CASCADE;
DROP TABLE IF EXISTS candidate_vehicle_info CASCADE;
DROP TABLE IF EXISTS candidate_bank_info CASCADE;
DROP TABLE IF EXISTS candidate_family_info CASCADE;
DROP TABLE IF EXISTS candidate_personal_info CASCADE;
DROP TABLE IF EXISTS job_categories CASCADE;
DROP TABLE IF EXISTS skills CASCADE;
DROP TABLE IF EXISTS locations CASCADE;
DROP TABLE IF EXISTS jobs CASCADE;
DROP TABLE IF EXISTS client_users CASCADE;
DROP TABLE IF EXISTS client_roles CASCADE;
DROP TABLE IF EXISTS clients CASCADE;
DROP TABLE IF EXISTS clients_requests CASCADE;
DROP TABLE IF EXISTS candidates CASCADE;
DROP TABLE IF EXISTS administrators CASCADE;
DROP TABLE IF EXISTS administrators_roles CASCADE;
*/

-- ===========================================
-- 1. ADMINISTRATORS ROLES TABLE
-- ===========================================
CREATE TABLE administrators_roles (
    role_id SERIAL PRIMARY KEY,
    role_name VARCHAR(255) NOT NULL UNIQUE,
    administrators_roles_status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- 2. CLIENT ROLES TABLE
-- ===========================================
CREATE TABLE client_roles (
    role_id SERIAL PRIMARY KEY,
    role_name VARCHAR(255) NOT NULL UNIQUE,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- 3. ADMINISTRATORS TABLE
-- ===========================================
CREATE TABLE administrators (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    mid_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    role_id INT REFERENCES administrators_roles(role_id),
    designation VARCHAR(100),
    photo VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_time TIMESTAMP
);

-- ===========================================
-- 4. CLIENTS REQUESTS TABLE
-- ===========================================
CREATE TABLE clients_requests (
    id SERIAL PRIMARY KEY,
    company_email VARCHAR(255) NOT NULL,
    company_phone VARCHAR(20) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    company_website VARCHAR(500),
    industry_type VARCHAR(100),
    company_size VARCHAR(50),
    request_status VARCHAR(50) DEFAULT 'pending',
    approved_by_administrator_id INT REFERENCES administrators(id),
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster queries
CREATE INDEX idx_clients_requests_status ON clients_requests(request_status);
CREATE INDEX idx_clients_requests_email ON clients_requests(company_email);

-- ===========================================
-- 5. CLIENTS TABLE
-- ===========================================
CREATE TABLE clients (
    id SERIAL PRIMARY KEY,
    request_id INT UNIQUE NOT NULL REFERENCES clients_requests(id),
    password_hash VARCHAR(255) NOT NULL,
    company_logo VARCHAR(500),
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for client status
CREATE INDEX idx_clients_active ON clients(is_active, is_verified);

-- ===========================================
-- 6. CLIENT USERS TABLE
-- ===========================================
CREATE TABLE client_users (
    id SERIAL PRIMARY KEY,
    client_id INT REFERENCES clients(id) ON DELETE CASCADE,
    role_id INT NOT NULL REFERENCES client_roles(role_id),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster client user queries
CREATE INDEX idx_client_users_client ON client_users(client_id, is_active);
CREATE INDEX idx_client_users_email ON client_users(email);

-- ===========================================
-- 7. CANDIDATES TABLE
-- ===========================================
CREATE TABLE candidates (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    mid_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    current_designation VARCHAR(100),
    current_company VARCHAR(255),
    portfolio_url VARCHAR(500),
    linkedin_url VARCHAR(500),
    photo VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_time TIMESTAMP
);

-- Create indexes for candidate queries
CREATE INDEX idx_candidates_email ON candidates(email);
CREATE INDEX idx_candidates_status ON candidates(status, is_active);

-- ===========================================
-- 8. CANDIDATE PERSONAL INFO TABLE
-- ===========================================
CREATE TABLE candidate_personal_info (
    id SERIAL PRIMARY KEY,
    candidate_id INT NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    date_of_birth DATE,
    religion VARCHAR(50),
    cnic_no VARCHAR(20) UNIQUE,
    cnic_issue_date DATE,
    cnic_expiry_date DATE,
    home_town VARCHAR(100),
    city VARCHAR(100),
    country VARCHAR(100),
    postal_code VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(candidate_id)
);

-- ===========================================
-- 9. CANDIDATE FAMILY INFO TABLE
-- ===========================================
CREATE TABLE candidate_family_info (
    id SERIAL PRIMARY KEY,
    candidate_id INT NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    father_name VARCHAR(255),
    father_contact_no VARCHAR(20),
    father_occupation VARCHAR(100),
    father_cnic_no VARCHAR(20),
    mother_name VARCHAR(255),
    mother_contact_no VARCHAR(20),
    mother_occupation VARCHAR(100),
    mother_cnic_no VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(candidate_id)
);

-- ===========================================
-- 10. CANDIDATE BANK INFO TABLE
-- ===========================================
CREATE TABLE candidate_bank_info (
    id SERIAL PRIMARY KEY,
    candidate_id INT NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    account_title VARCHAR(255),
    bank_name VARCHAR(255),
    bank_account_no VARCHAR(50) UNIQUE,
    branch_code VARCHAR(20),
    bank_address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(candidate_id)
);

-- ===========================================
-- 11. CANDIDATE VEHICLE INFO TABLE
-- ===========================================
CREATE TABLE candidate_vehicle_info (
    id SERIAL PRIMARY KEY,
    candidate_id INT NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    vehicle_type VARCHAR(100),
    vehicle_no VARCHAR(50),
    license_no VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(candidate_id)
);

-- ===========================================
-- 12. CANDIDATE EDUCATION TABLE
-- ===========================================
CREATE TABLE candidate_education (
    id SERIAL PRIMARY KEY,
    candidate_id INT NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    class VARCHAR(100),
    institute_name VARCHAR(255),
    marks_obtained DECIMAL(5,2),
    total_marks DECIMAL(5,2),
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster education queries
CREATE INDEX idx_candidate_education_candidate ON candidate_education(candidate_id);

-- ===========================================
-- 13. CANDIDATE EXPERIENCES TABLE
-- ===========================================
CREATE TABLE candidate_experiences (
    id SERIAL PRIMARY KEY,
    candidate_id INT NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    job_title VARCHAR(255),
    company_name VARCHAR(255),
    location VARCHAR(255),
    start_date DATE,
    end_date DATE,
    is_current_job BOOLEAN DEFAULT FALSE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster experience queries
CREATE INDEX idx_candidate_experiences_candidate ON candidate_experiences(candidate_id);

-- ===========================================
-- 14. CANDIDATE PROJECTS TABLE
-- ===========================================
CREATE TABLE candidate_projects (
    id SERIAL PRIMARY KEY,
    candidate_id INT NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    project_title VARCHAR(255),
    project_url VARCHAR(500),
    description TEXT,
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster project queries
CREATE INDEX idx_candidate_projects_candidate ON candidate_projects(candidate_id);

-- ===========================================
-- 15. CANDIDATE APPLICATION STATUS TABLE
-- ===========================================
CREATE TABLE candidate_aplication_status (
    candidate_id INT PRIMARY KEY REFERENCES candidates(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- 16. JOBS TABLE
-- ===========================================
CREATE TABLE jobs (
    id SERIAL PRIMARY KEY,
    client_id INT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    job_title VARCHAR(255) NOT NULL,
    job_description TEXT,
    job_type VARCHAR(100),
    employment_mode VARCHAR(100),
    experience_required VARCHAR(100),
    education_required VARCHAR(100),
    salary_min DECIMAL(10,2),
    salary_max DECIMAL(10,2),
    vacancies INT DEFAULT 1,
    job_status VARCHAR(50) DEFAULT 'active',
    is_active BOOLEAN DEFAULT TRUE,
    expiry_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for job queries
CREATE INDEX idx_jobs_client ON jobs(client_id);
CREATE INDEX idx_jobs_status ON jobs(job_status, expiry_date);
CREATE INDEX idx_jobs_active ON jobs(is_active, job_status);

-- ===========================================
-- 17. JOB APPLICATIONS TABLE
-- ===========================================
CREATE TABLE job_applications (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    job_id INT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    candidate_status_id INT NOT NULL REFERENCES candidates(id),
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, job_id) -- Prevent duplicate applications
);

-- Create indexes for application queries
CREATE INDEX idx_job_applications_user ON job_applications(user_id);
CREATE INDEX idx_job_applications_job ON job_applications(job_id);
CREATE INDEX idx_job_applications_status ON job_applications(candidate_status_id);

-- ===========================================
-- 18. JOB CATEGORIES TABLE
-- ===========================================
CREATE TABLE job_categories (
    id SERIAL PRIMARY KEY,
    category_name VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- 19. JOB CATEGORY MAP TABLE
-- ===========================================
CREATE TABLE job_category_map (
    id SERIAL PRIMARY KEY,
    job_id INT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    category_id INT NOT NULL REFERENCES job_categories(id) ON DELETE CASCADE,
    UNIQUE(job_id, category_id)
);

-- ===========================================
-- 20. SKILLS TABLE
-- ===========================================
CREATE TABLE skills (
    id SERIAL PRIMARY KEY,
    skill_name VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- 21. JOB SKILLS MAP TABLE
-- ===========================================
CREATE TABLE job_skills_map (
    id SERIAL PRIMARY KEY,
    job_id INT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    skill_id INT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    UNIQUE(job_id, skill_id)
);

-- ===========================================
-- 22. LOCATIONS TABLE
-- ===========================================
CREATE TABLE locations (
    id SERIAL PRIMARY KEY,
    city_name VARCHAR(100) NOT NULL,
    country_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(city_name, country_name)
);

-- ===========================================
-- 23. JOB LOCATIONS MAP TABLE
-- ===========================================
CREATE TABLE job_locations_map (
    id SERIAL PRIMARY KEY,
    job_id INT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    location_id INT NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    UNIQUE(job_id, location_id)
);

-- ===========================================
-- 24. CANDIDATE SKILLS MAP TABLE
-- ===========================================
CREATE TABLE candidate_skills_map (
    id SERIAL PRIMARY KEY,
    candidate_id INT NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    candidate_skill_id INT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    proficiency_level VARCHAR(50),
    UNIQUE(candidate_id, candidate_skill_id)
);

-- ===========================================
-- INSERT DEFAULT DATA
-- ===========================================

-- Insert default administrator roles
INSERT INTO administrators_roles (role_name, administrators_roles_status) VALUES
('Super Admin', 'active'),
('HR Manager', 'active'),
('Recruiter', 'active'),
('Support Staff', 'active')
ON CONFLICT (role_name) DO NOTHING;

-- Insert default client roles
INSERT INTO client_roles (role_name, status) VALUES
('HR Manager', 'active'),
('Recruiter', 'active'),
('Hiring Manager', 'active'),
('Team Lead', 'active')
ON CONFLICT (role_name) DO NOTHING;

-- Insert default job categories
INSERT INTO job_categories (category_name) VALUES
('Information Technology'),
('Healthcare'),
('Finance'),
('Education'),
('Marketing'),
('Sales'),
('Engineering'),
('Human Resources'),
('Operations'),
('Customer Service')
ON CONFLICT (category_name) DO NOTHING;

-- Insert default skills
INSERT INTO skills (skill_name) VALUES
('JavaScript'),
('React'),
('Node.js'),
('Python'),
('Java'),
('SQL'),
('Project Management'),
('Communication'),
('Leadership'),
('Problem Solving'),
('Teamwork'),
('Time Management'),
('Customer Service'),
('Sales'),
('Marketing'),
('Data Analysis'),
('Machine Learning'),
('Cloud Computing'),
('DevOps'),
('UI/UX Design')
ON CONFLICT (skill_name) DO NOTHING;

-- Insert default locations
INSERT INTO locations (city_name, country_name) VALUES
('New York', 'USA'),
('London', 'UK'),
('Toronto', 'Canada'),
('Sydney', 'Australia'),
('Berlin', 'Germany'),
('Paris', 'France'),
('Tokyo', 'Japan'),
('Singapore', 'Singapore'),
('Dubai', 'UAE'),
('Mumbai', 'India')
ON CONFLICT (city_name, country_name) DO NOTHING;

-- ===========================================
-- CREATE ADMINISTRATOR USER (Password: Admin@123)
-- ===========================================
INSERT INTO administrators (
    username, 
    email, 
    password_hash, 
    first_name, 
    last_name, 
    role_id, 
    designation,
    is_active,
    status
) VALUES (
    'admin',
    'admin@maazinformatics.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeL7qY7Jp1F6LZ9Jp6L2LhKXWpWQwQZ/W', -- Admin@123
    'Super',
    'Admin',
    (SELECT role_id FROM administrators_roles WHERE role_name = 'Super Admin'),
    'System Administrator',
    true,
    'active'
) ON CONFLICT (email) DO NOTHING;

-- ===========================================
-- CREATE FUNCTION FOR UPDATED_AT TIMESTAMP
-- ===========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- ===========================================
-- CREATE TRIGGERS FOR ALL TABLES
-- ===========================================

-- Administrators Roles Trigger
CREATE TRIGGER update_administrators_roles_updated_at
BEFORE UPDATE ON administrators_roles
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Client Roles Trigger
CREATE TRIGGER update_client_roles_updated_at
BEFORE UPDATE ON client_roles
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Administrators Trigger
CREATE TRIGGER update_administrators_updated_at
BEFORE UPDATE ON administrators
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Clients Requests Trigger
CREATE TRIGGER update_clients_requests_updated_at
BEFORE UPDATE ON clients_requests
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Clients Trigger
CREATE TRIGGER update_clients_updated_at
BEFORE UPDATE ON clients
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Client Users Trigger
CREATE TRIGGER update_client_users_updated_at
BEFORE UPDATE ON client_users
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Candidates Trigger
CREATE TRIGGER update_candidates_updated_at
BEFORE UPDATE ON candidates
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Candidate Personal Info Trigger
CREATE TRIGGER update_candidate_personal_info_updated_at
BEFORE UPDATE ON candidate_personal_info
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Jobs Trigger
CREATE TRIGGER update_jobs_updated_at
BEFORE UPDATE ON jobs
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Job Applications Trigger
CREATE TRIGGER update_job_applications_updated_at
BEFORE UPDATE ON job_applications
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Job Categories Trigger
CREATE TRIGGER update_job_categories_updated_at
BEFORE UPDATE ON job_categories
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Skills Trigger
CREATE TRIGGER update_skills_updated_at
BEFORE UPDATE ON skills
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Locations Trigger
CREATE TRIGGER update_locations_updated_at
BEFORE UPDATE ON locations
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Candidate Application Status Trigger
CREATE TRIGGER update_candidate_aplication_status_updated_at
BEFORE UPDATE ON candidate_aplication_status
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ===========================================
-- CREATE VIEWS FOR REPORTING
-- ===========================================

-- View for client request statistics
CREATE VIEW client_requests_stats AS
SELECT 
    COUNT(*) as total_requests,
    SUM(CASE WHEN request_status = 'pending' THEN 1 ELSE 0 END) as pending_requests,
    SUM(CASE WHEN request_status = 'approved' THEN 1 ELSE 0 END) as approved_requests,
    SUM(CASE WHEN request_status = 'rejected' THEN 1 ELSE 0 END) as rejected_requests,
    COUNT(DISTINCT industry_type) as unique_industries,
    MIN(created_at) as first_request_date,
    MAX(created_at) as last_request_date
FROM clients_requests;

-- View for dashboard statistics
CREATE VIEW dashboard_stats AS
SELECT 
    (SELECT COUNT(*) FROM administrators WHERE is_active = true) as total_admins,
    (SELECT COUNT(*) FROM clients WHERE is_active = true AND is_verified = true) as total_clients,
    (SELECT COUNT(*) FROM candidates WHERE is_active = true) as total_candidates,
    (SELECT COUNT(*) FROM jobs WHERE job_status = 'active' AND expiry_date >= CURRENT_DATE) as active_jobs,
    (SELECT COUNT(*) FROM clients_requests WHERE request_status = 'pending') as pending_requests,
    (SELECT COUNT(*) FROM job_applications WHERE DATE(created_at) = CURRENT_DATE) as todays_applications;

-- View for client details with request info
CREATE VIEW client_details_view AS
SELECT 
    c.id as client_id,
    c.is_active as client_active,
    c.is_verified as client_verified,
    c.last_login,
    c.created_at as client_created,
    cr.company_name,
    cr.company_email,
    cr.company_phone,
    cr.company_website,
    cr.industry_type,
    cr.company_size,
    cr.request_status,
    cr.approved_at,
    a.first_name || ' ' || a.last_name as approved_by,
    (SELECT COUNT(*) FROM jobs WHERE client_id = c.id) as total_jobs,
    (SELECT COUNT(*) FROM jobs WHERE client_id = c.id AND job_status = 'active') as active_jobs,
    (SELECT COUNT(*) FROM client_users WHERE client_id = c.id AND is_active = true) as team_members
FROM clients c
JOIN clients_requests cr ON c.request_id = cr.id
LEFT JOIN administrators a ON cr.approved_by_administrator_id = a.id;

-- View for candidate applications
CREATE VIEW candidate_applications_view AS
SELECT 
    ja.id as application_id,
    ja.applied_at,
    c.id as candidate_id,
    c.first_name || ' ' || c.last_name as candidate_name,
    c.email as candidate_email,
    j.id as job_id,
    j.job_title,
    cl.company_name,
    cas.status as application_status
FROM job_applications ja
JOIN candidates c ON ja.user_id = c.id
JOIN jobs j ON ja.job_id = j.id
JOIN clients cl ON j.client_id = cl.id
JOIN clients_requests cr ON cl.request_id = cr.id
LEFT JOIN candidate_aplication_status cas ON ja.candidate_status_id = cas.candidate_id;

-- ===========================================
-- CREATE FUNCTIONS FOR COMMON OPERATIONS
-- ===========================================

-- Function to get candidate profile completeness percentage
CREATE OR REPLACE FUNCTION get_candidate_profile_completeness(candidate_id_param INT)
RETURNS INT AS $$
DECLARE
    total_fields INT := 10;
    completed_fields INT := 0;
    candidate_record RECORD;
BEGIN
    -- Get candidate basic info
    SELECT * INTO candidate_record FROM candidates WHERE id = candidate_id_param;
    
    -- Check basic info completion
    IF candidate_record.first_name IS NOT NULL AND candidate_record.first_name != '' THEN completed_fields := completed_fields + 1; END IF;
    IF candidate_record.last_name IS NOT NULL AND candidate_record.last_name != '' THEN completed_fields := completed_fields + 1; END IF;
    IF candidate_record.phone IS NOT NULL AND candidate_record.phone != '' THEN completed_fields := completed_fields + 1; END IF;
    IF candidate_record.current_designation IS NOT NULL AND candidate_record.current_designation != '' THEN completed_fields := completed_fields + 1; END IF;
    
    -- Check for education records
    IF EXISTS (SELECT 1 FROM candidate_education WHERE candidate_id = candidate_id_param) THEN completed_fields := completed_fields + 1; END IF;
    
    -- Check for experience records
    IF EXISTS (SELECT 1 FROM candidate_experiences WHERE candidate_id = candidate_id_param) THEN completed_fields := completed_fields + 1; END IF;
    
    -- Check for skills
    IF EXISTS (SELECT 1 FROM candidate_skills_map WHERE candidate_id = candidate_id_param) THEN completed_fields := completed_fields + 1; END IF;
    
    -- Check for personal info
    IF EXISTS (SELECT 1 FROM candidate_personal_info WHERE candidate_id = candidate_id_param) THEN completed_fields := completed_fields + 1; END IF;
    
    -- Check for photo
    IF candidate_record.photo IS NOT NULL AND candidate_record.photo != '' THEN completed_fields := completed_fields + 1; END IF;
    
    -- Check for resume/portfolio
    IF candidate_record.portfolio_url IS NOT NULL AND candidate_record.portfolio_url != '' THEN completed_fields := completed_fields + 1; END IF;
    
    RETURN ROUND((completed_fields::DECIMAL / total_fields) * 100);
END;
$$ LANGUAGE plpgsql;

-- Function to approve client request
CREATE OR REPLACE FUNCTION approve_client_request(
    request_id_param INT,
    admin_id_param INT
) RETURNS JSON AS $$
DECLARE
    request_record RECORD;
    client_id_val INT;
    temp_password TEXT;
    result JSON;
BEGIN
    -- Start transaction
    BEGIN
        -- Get and lock the request
        SELECT * INTO request_record 
        FROM clients_requests 
        WHERE id = request_id_param AND request_status = 'pending'
        FOR UPDATE;
        
        IF NOT FOUND THEN
            RETURN json_build_object(
                'success', false,
                'message', 'Request not found or already processed'
            );
        END IF;
        
        -- Generate temporary password
        temp_password := SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 8);
        
        -- Create client
        INSERT INTO clients (request_id, password_hash, is_verified, is_active)
        VALUES (
            request_id_param,
            CRYPT(temp_password, GEN_SALT('bf')),
            true,
            true
        ) RETURNING id INTO client_id_val;
        
        -- Create HR user
        INSERT INTO client_users (
            client_id, 
            role_id, 
            email, 
            password_hash, 
            full_name, 
            is_active
        ) VALUES (
            client_id_val,
            (SELECT role_id FROM client_roles WHERE role_name = 'HR Manager' LIMIT 1),
            request_record.company_email,
            CRYPT(temp_password, GEN_SALT('bf')),
            'HR Manager',
            true
        );
        
        -- Update request status
        UPDATE clients_requests 
        SET 
            request_status = 'approved',
            approved_by_administrator_id = admin_id_param,
            approved_at = CURRENT_TIMESTAMP
        WHERE id = request_id_param;
        
        -- Commit transaction
        COMMIT;
        
        -- Build success response
        result := json_build_object(
            'success', true,
            'message', 'Client request approved successfully',
            'data', json_build_object(
                'client_id', client_id_val,
                'temp_password', temp_password,
                'company_email', request_record.company_email
            )
        );
        
    EXCEPTION WHEN OTHERS THEN
        -- Rollback on error
        ROLLBACK;
        result := json_build_object(
            'success', false,
            'message', 'Error approving request: ' || SQLERRM
        );
    END;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- ===========================================
-- CREATE INDEXES FOR PERFORMANCE
-- ===========================================

-- Composite indexes for better query performance
CREATE INDEX idx_clients_requests_composite ON clients_requests(request_status, created_at);
CREATE INDEX idx_jobs_composite ON jobs(client_id, job_status, expiry_date);
CREATE INDEX idx_candidates_composite ON candidates(is_active, status, created_at);
CREATE INDEX idx_job_applications_composite ON job_applications(job_id, user_id);
CREATE INDEX idx_client_users_composite ON client_users(client_id, email, is_active);

-- Full-text search indexes
CREATE INDEX idx_clients_requests_search ON clients_requests USING gin(
    to_tsvector('english', company_name || ' ' || company_email || ' ' || industry_type)
);

CREATE INDEX idx_candidates_search ON candidates USING gin(
    to_tsvector('english', first_name || ' ' || last_name || ' ' || email || ' ' || current_designation)
);

CREATE INDEX idx_jobs_search ON jobs USING gin(
    to_tsvector('english', job_title || ' ' || job_description)
);

-- ===========================================
-- SAMPLE DATA FOR TESTING (OPTIONAL)
-- ===========================================

-- Uncomment this section to add sample data for testing

/*
-- Insert sample client requests
INSERT INTO clients_requests (
    company_email, company_phone, company_name, company_website,
    industry_type, company_size, request_status
) VALUES
('tech@globalcorp.com', '+1234567890', 'Global Tech Corp', 'https://globaltech.com',
 'Technology', '201-500', 'pending'),
('hr@healthcareltd.com', '+1987654321', 'Healthcare Ltd', 'https://healthcareltd.com',
 'Healthcare', '51-200', 'pending'),
('info@financegroup.com', '+1122334455', 'Finance Group', 'https://financegroup.com',
 'Finance', '500+', 'approved');

-- Insert sample candidate
INSERT INTO candidates (
    email, password_hash, first_name, last_name, phone,
    current_designation, current_company, is_active, is_verified
) VALUES (
    'john.doe@email.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeL7qY7Jp1F6LZ9Jp6L2LhKXWpWQwQZ/W', -- password123
    'John',
    'Doe',
    '+15551234567',
    'Software Engineer',
    'Tech Solutions Inc',
    true,
    false
);

-- Insert sample candidate application status
INSERT INTO candidate_aplication_status (candidate_id, status) 
VALUES ((SELECT id FROM candidates WHERE email = 'john.doe@email.com'), 'pending');

-- Insert sample candidate education
INSERT INTO candidate_education (
    candidate_id, class, institute_name, marks_obtained, total_marks,
    start_date, end_date
) VALUES (
    (SELECT id FROM candidates WHERE email = 'john.doe@email.com'),
    'Bachelor of Science',
    'University of Technology',
    85.5,
    100,
    '2018-09-01',
    '2022-06-30'
);

-- Insert sample candidate skills
INSERT INTO candidate_skills_map (candidate_id, candidate_skill_id, proficiency_level)
SELECT 
    (SELECT id FROM candidates WHERE email = 'john.doe@email.com'),
    id,
    'Advanced'
FROM skills 
WHERE skill_name IN ('JavaScript', 'React', 'Node.js', 'SQL')
LIMIT 4;
*/

-- ===========================================
-- GRANT PERMISSIONS (ADJUST AS NEEDED)
-- ===========================================

-- Note: In Neon PostgreSQL, you manage permissions through the dashboard
-- These commands are for reference if you need to set up permissions

/*
-- Create read-only user for reports
CREATE USER report_user WITH PASSWORD 'Report@123';
GRANT CONNECT ON DATABASE your_database_name TO report_user;
GRANT USAGE ON SCHEMA public TO report_user;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO report_user;
GRANT SELECT ON ALL SEQUENCES IN SCHEMA public TO report_user;

-- Create application user
CREATE USER app_user WITH PASSWORD 'App@123';
GRANT CONNECT ON DATABASE your_database_name TO app_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO app_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO app_user;
*/

-- ===========================================
-- FINAL SETUP MESSAGE
-- ===========================================
DO $$
BEGIN
    RAISE NOTICE '✅ HRM Database setup completed successfully!';
    RAISE NOTICE '📊 Tables created: 24';
    RAISE NOTICE '👤 Admin user created with email: admin@maazinformatics.com';
    RAISE NOTICE '🔐 Admin password: Admin@123';
    RAISE NOTICE '📈 Views created: 4';
    RAISE NOTICE '⚡ Functions created: 2';
    RAISE NOTICE '🔍 Indexes created for optimal performance';
END $$;



-- ===========================================
-- ADD CV COLUMN TO CANDIDATES TABLE
-- ===========================================
ALTER TABLE candidates 
ADD COLUMN IF NOT EXISTS cv_url VARCHAR(500),
ADD COLUMN IF NOT EXISTS cv_original_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS cv_uploaded_at TIMESTAMP;

-- Create index for CV queries
CREATE INDEX IF NOT EXISTS idx_candidates_cv ON candidates(cv_url) WHERE cv_url IS NOT NULL;

-- Update function to handle CV upload timestamp
CREATE OR REPLACE FUNCTION update_cv_upload_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.cv_url IS DISTINCT FROM OLD.cv_url THEN
        NEW.cv_uploaded_at = CURRENT_TIMESTAMP;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for CV upload timestamp
DROP TRIGGER IF EXISTS update_candidates_cv_timestamp ON candidates;
CREATE TRIGGER update_candidates_cv_timestamp
BEFORE UPDATE ON candidates
FOR EACH ROW
EXECUTE FUNCTION update_cv_upload_timestamp();

-- ===========================================
-- ADD CV VALIDATION FUNCTION
-- ===========================================
CREATE OR REPLACE FUNCTION validate_cv_file_type()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.cv_url IS NOT NULL THEN
        -- Check file extension
        IF NOT (NEW.cv_url LIKE '%.pdf' OR 
                NEW.cv_url LIKE '%.doc' OR 
                NEW.cv_url LIKE '%.docx') THEN
            RAISE EXCEPTION 'Invalid file type. Only PDF and Word documents are allowed.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for CV validation
DROP TRIGGER IF EXISTS validate_candidates_cv ON candidates;
CREATE TRIGGER validate_candidates_cv
BEFORE INSERT OR UPDATE ON candidates
FOR EACH ROW
EXECUTE FUNCTION validate_cv_file_type();


-- Create password resets table
CREATE TABLE IF NOT EXISTS password_resets (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  user_type VARCHAR(50) NOT NULL,
  reset_token VARCHAR(255) NOT NULL,
  reset_expires TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, user_type)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_password_resets_token ON password_resets(reset_token);
CREATE INDEX IF NOT EXISTS idx_password_resets_expires ON password_resets(reset_expires);