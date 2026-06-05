-- WSpeedrun.com — Game Service Database Setup
CREATE DATABASE IF NOT EXISTS game_db;
USE game_db;

CREATE TABLE IF NOT EXISTS games (
    game_id VARCHAR(36) PRIMARY KEY,
    game_name VARCHAR(255) NOT NULL,
    description VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS run_categories (
    run_category_id VARCHAR(36) PRIMARY KEY,
    game_id VARCHAR(36) NOT NULL,
    run_category_name VARCHAR(255) NOT NULL,
    FOREIGN KEY (game_id) REFERENCES games(game_id) ON DELETE CASCADE
);