CREATE DATABASE myapp;

USE myapp;

CREATE TABLE visitor_info (
    id INT AUTO_INCREMENT PRIMARY KEY,
    v_name VARCHAR(42) NOT NULL,
    rating INT NOT NULL
);