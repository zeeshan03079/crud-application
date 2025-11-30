CREATE DATABASE IF NOT EXISTS taskflow_db;
USE taskflow_db;

CREATE TABLE tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Optional: Insert sample data
INSERT INTO tasks (title, description, priority, status, due_date) VALUES
('Complete Project Proposal', 'Finish the client project proposal document', 'high', 'pending', '2024-12-20'),
('Team Meeting Preparation', 'Prepare agenda and materials for team meeting', 'medium', 'in_progress', '2024-12-18'),
('Learn New Framework', 'Research and practice new web framework', 'low', 'completed', '2024-12-15');