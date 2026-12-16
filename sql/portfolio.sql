CREATE DATABASE IF NOT EXISTS portfolio;
USE portfolio;

CREATE TABLE profile (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  title VARCHAR(100) NOT NULL,
  bio TEXT,
  email VARCHAR(100),
  phone VARCHAR(20),
  profile_image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  skill_name VARCHAR(100) NOT NULL,
  proficiency_level VARCHAR(50) NOT NULL,
  category VARCHAR(50) DEFAULT 'Technical',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  link VARCHAR(255),
  tech_stack VARCHAR(255),
  project_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE hobbies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  hobby_name VARCHAR(150) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE education (
  id INT AUTO_INCREMENT PRIMARY KEY,
  institution VARCHAR(255) NOT NULL,
  degree VARCHAR(255),
  field_of_study VARCHAR(255),
  start_date DATE,
  end_date DATE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional indexes for performance
CREATE INDEX idx_profile_name ON profile(full_name);



INSERT INTO profile (full_name, title, bio, email, phone, profile_image)
VALUES ('John Doe', 'Full Stack Developer', 'Passionate about web development.', 'john@example.com', '123-456-7890', 'assets/img/profile.jpg');

-- Sample data for hobbies and education
INSERT INTO hobbies (hobby_name, description) VALUES ('Photography', 'Landscape and street photography');
INSERT INTO hobbies (hobby_name, description) VALUES ('Cycling', 'Road cycling and weekend trips');

INSERT INTO education (institution, degree, field_of_study, start_date, end_date, description) VALUES ('State University', 'BSc Computer Science', 'Computer Science', '2015-09-01', '2019-06-01', 'Graduated with honors');
INSERT INTO education (institution, degree, field_of_study, start_date, end_date, description) VALUES ('Community College', 'Associate Degree', 'Web Development', '2013-09-01', '2015-06-01', 'Focused on web technologies');

-- ==========================
-- Advanced SQL examples
-- Includes: triggers, stored functions, stored procedures, views, and a sample query using a subquery
-- Note: DELIMITER is changed where required for routines/triggers in MySQL
-- ==========================

-- 1) Stored function: returns the total number of skills
DELIMITER //
CREATE FUNCTION get_skill_count() RETURNS INT DETERMINISTIC
BEGIN
  DECLARE cnt INT;
  SELECT COUNT(*) INTO cnt FROM skills;
  RETURN cnt;
END//

-- 2) Stored procedure: insert a project and return the new id via an OUT parameter
CREATE PROCEDURE add_project(
  IN p_title VARCHAR(150),
  IN p_description TEXT,
  IN p_link VARCHAR(255),
  IN p_tech_stack VARCHAR(255),
  IN p_project_date DATE,
  OUT p_id INT
)
BEGIN
  INSERT INTO projects (title, description, link, tech_stack, project_date)
  VALUES (p_title, p_description, p_link, p_tech_stack, p_project_date);
  SET p_id = LAST_INSERT_ID();
END//

DELIMITER ;

-- Example of calling the procedure (run in a client):
-- CALL add_project('New Project','Desc','https://example.com','PHP,MySQL','2025-12-01', @new_id); SELECT @new_id;

-- 3) Site-level stats table and triggers to maintain skill counts
CREATE TABLE IF NOT EXISTS site_stats (
  id INT PRIMARY KEY,
  total_skills INT DEFAULT 0,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Initialize stats row (id = 1)
INSERT INTO site_stats (id, total_skills)
VALUES (1, (SELECT COUNT(*) FROM skills))
ON DUPLICATE KEY UPDATE total_skills = VALUES(total_skills);

-- Triggers to update stats on skills INSERT/DELETE
DELIMITER //
CREATE TRIGGER after_skills_insert AFTER INSERT ON skills
FOR EACH ROW
BEGIN
  UPDATE site_stats SET total_skills = total_skills + 1 WHERE id = 1;
END//

CREATE TRIGGER after_skills_delete AFTER DELETE ON skills
FOR EACH ROW
BEGIN
  UPDATE site_stats SET total_skills = GREATEST(total_skills - 1, 0) WHERE id = 1;
END//

DELIMITER ;

-- 4) View: aggregated skills by category
CREATE OR REPLACE VIEW skills_by_category AS
SELECT
  category,
  COUNT(*) AS count,
  GROUP_CONCAT(skill_name SEPARATOR ', ') AS skills
FROM skills
GROUP BY category;

-- 5) Example query using a subquery: select projects created after the latest education end date
-- SELECT p.* FROM projects p WHERE p.project_date > (SELECT MAX(end_date) FROM education);

-- Usage examples:
-- SELECT get_skill_count();
-- SELECT * FROM skills_by_category;
-- SELECT * FROM site_stats WHERE id = 1;

-- ==========================
-- End advanced SQL examples
-- ==========================
