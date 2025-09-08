-- Migration: Create base tables for user management and consent tracking
-- This includes the existing tables provided by the user

-- User profiles table (already created by user)
CREATE TABLE IF NOT EXISTS user_profiles (
    id SERIAL PRIMARY KEY,
    address VARCHAR(42) UNIQUE NOT NULL, -- Ethereum address or user ID
    name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(20),
    role VARCHAR(50), -- patient, provider, researcher, etc.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Data usage logs table (already created by user)
CREATE TABLE IF NOT EXISTS data_usage_logs (
    id SERIAL PRIMARY KEY,
    patient_address VARCHAR(42) REFERENCES user_profiles(address) ON DELETE CASCADE,
    accessed_by VARCHAR(42), -- Ethereum address or user ID who accessed the data
    access_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    purpose VARCHAR(255),
    action VARCHAR(50), -- view, download, etc.
    details TEXT, -- More detailed information if needed
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Consent history table (already created by user)
CREATE TABLE IF NOT EXISTS consent_history (
    id SERIAL PRIMARY KEY,
    patient_address VARCHAR(42) REFERENCES user_profiles(address) ON DELETE CASCADE,
    granted BOOLEAN,
    consent_scope VARCHAR(255), -- scope of consent (e.g., clinical use, research)
    consent_purpose VARCHAR(255), -- purpose of consent (e.g., AI, clinical trials)
    granted_by VARCHAR(42), -- Who granted the consent (user address or admin)
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_address ON user_profiles(address);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);
CREATE INDEX IF NOT EXISTS idx_data_usage_logs_patient ON data_usage_logs(patient_address);
CREATE INDEX IF NOT EXISTS idx_data_usage_logs_time ON data_usage_logs(access_time);
CREATE INDEX IF NOT EXISTS idx_consent_history_patient ON consent_history(patient_address);
CREATE INDEX IF NOT EXISTS idx_consent_history_time ON consent_history(start_time);

