-- Import this file on your online hosting (phpMyAdmin > your database > Import).
-- It is portfolio.sql without CREATE DATABASE, triggers, functions and procedures,
-- because most shared hosts don't allow those. The website doesn't need them.
-- The admin login tables are created automatically the first time you log in.

CREATE TABLE profile (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  title VARCHAR(100) NOT NULL,
  bio TEXT,
  email VARCHAR(100),
  phone VARCHAR(20),
  profile_image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  skill_name VARCHAR(100) NOT NULL,
  proficiency_level VARCHAR(50) NOT NULL,
  category VARCHAR(50) DEFAULT 'Technical',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  link VARCHAR(255),
  tech_stack VARCHAR(255),
  project_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE hobbies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  hobby_name VARCHAR(150) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE education (
  id INT AUTO_INCREMENT PRIMARY KEY,
  institution VARCHAR(255) NOT NULL,
  degree VARCHAR(255),
  field_of_study VARCHAR(255),
  start_date DATE,
  end_date DATE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

-- Optional indexes for performance
CREATE INDEX idx_profile_name ON profile(full_name);

INSERT INTO profile (full_name, title, bio, email, phone, profile_image)
VALUES ('John Doe', 'Full Stack Developer', 'Passionate about web development.', 'john@example.com', '123-456-7890', NULL);

-- Sample data for hobbies and education
INSERT INTO hobbies (hobby_name, description) VALUES ('Photography', 'Landscape and street photography');
INSERT INTO hobbies (hobby_name, description) VALUES ('Cycling', 'Road cycling and weekend trips');

INSERT INTO education (institution, degree, field_of_study, start_date, end_date, description) VALUES ('State University', 'BSc Computer Science', 'Computer Science', '2015-09-01', '2019-06-01', 'Graduated with honors');
INSERT INTO education (institution, degree, field_of_study, start_date, end_date, description) VALUES ('Community College', 'Associate Degree', 'Web Development', '2013-09-01', '2015-06-01', 'Focused on web technologies');
