-- WSpeedrun.com — Run Service Database Setup
CREATE DATABASE IF NOT EXISTS run_db;
USE run_db;

CREATE TABLE IF NOT EXISTS runs (
    run_id VARCHAR(36) PRIMARY KEY,
    run_category_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    vod_url VARCHAR(255) NOT NULL,
    run_duration BIGINT NOT NULL,
    submitted_at DATETIME NOT NULL,
    verified_at DATETIME,
    status VARCHAR(25) NOT NULL
);

CREATE TABLE IF NOT EXISTS comments (
    comment_id VARCHAR(36) PRIMARY KEY,
    run_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    comment VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL,
    FOREIGN KEY (run_id) REFERENCES runs(run_id) ON DELETE CASCADE
);