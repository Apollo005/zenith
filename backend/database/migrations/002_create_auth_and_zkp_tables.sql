-- Migration: Create authentication and ZKP-related tables

-- User sessions table for dashboard authentication
CREATE TABLE IF NOT EXISTS user_sessions (
    id SERIAL PRIMARY KEY,
    user_address VARCHAR(42) REFERENCES user_profiles(address) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    refresh_token VARCHAR(255),
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_accessed TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE
);

-- User authentication credentials table
CREATE TABLE IF NOT EXISTS user_auth (
    id SERIAL PRIMARY KEY,
    user_address VARCHAR(42) REFERENCES user_profiles(address) ON DELETE CASCADE,
    password_hash VARCHAR(255), -- For traditional login
    salt VARCHAR(255),
    two_fa_secret VARCHAR(255), -- For 2FA if implemented
    login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ZKP proofs table
CREATE TABLE IF NOT EXISTS zkp_proofs (
    id SERIAL PRIMARY KEY,
    proof_id VARCHAR(255) UNIQUE NOT NULL, -- Unique identifier for the proof
    prover_address VARCHAR(42) REFERENCES user_profiles(address) ON DELETE CASCADE,
    verifier_address VARCHAR(42), -- Who will verify this proof - pharm or something else
    proof_type VARCHAR(100) NOT NULL, -- Type of ZKP (consent, identity, etc.)
    proof_data JSONB NOT NULL, -- The actual proof data
    public_inputs JSONB, -- Public inputs for verification
    circuit_name VARCHAR(100), -- Name of the circuit used
    commitment_hash VARCHAR(255), -- Hash of the commitment
    status VARCHAR(50) DEFAULT 'pending', -- pending, verified, rejected, expired
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    verified_at TIMESTAMP,
    metadata JSONB -- Additional metadata
);

-- ZKP verification logs table
CREATE TABLE IF NOT EXISTS zkp_verification_logs (
    id SERIAL PRIMARY KEY,
    proof_id VARCHAR(255) REFERENCES zkp_proofs(proof_id) ON DELETE CASCADE,
    verifier_address VARCHAR(42),
    verification_result BOOLEAN,
    verification_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    error_message TEXT,
    gas_used BIGINT, -- If verification happens on-chain
    transaction_hash VARCHAR(66), -- If verification is recorded on blockchain
    verification_method VARCHAR(50), -- on-chain, off-chain, hybrid
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- API access tokens table (for secure API access)
CREATE TABLE IF NOT EXISTS api_tokens (
    id SERIAL PRIMARY KEY,
    token_hash VARCHAR(255) UNIQUE NOT NULL,
    user_address VARCHAR(42) REFERENCES user_profiles(address) ON DELETE CASCADE,
    token_name VARCHAR(100), -- Human-readable name for the token
    permissions JSONB, -- JSON array of permissions
    rate_limit INTEGER DEFAULT 1000, -- Requests per hour
    usage_count INTEGER DEFAULT 0,
    last_used TIMESTAMP,
    expires_at TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit log table for sensitive operations
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    user_address VARCHAR(42),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50), -- consent, profile, zkp_proof, etc.
    resource_id VARCHAR(255),
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    success BOOLEAN DEFAULT TRUE,
    error_message TEXT
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_address);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires ON user_sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_user_auth_address ON user_auth(user_address);
CREATE INDEX IF NOT EXISTS idx_zkp_proofs_id ON zkp_proofs(proof_id);
CREATE INDEX IF NOT EXISTS idx_zkp_proofs_prover ON zkp_proofs(prover_address);
CREATE INDEX IF NOT EXISTS idx_zkp_proofs_type ON zkp_proofs(proof_type);
CREATE INDEX IF NOT EXISTS idx_zkp_proofs_status ON zkp_proofs(status);
CREATE INDEX IF NOT EXISTS idx_zkp_verification_logs_proof ON zkp_verification_logs(proof_id);
CREATE INDEX IF NOT EXISTS idx_zkp_verification_logs_verifier ON zkp_verification_logs(verifier_address);
CREATE INDEX IF NOT EXISTS idx_api_tokens_hash ON api_tokens(token_hash);
CREATE INDEX IF NOT EXISTS idx_api_tokens_user ON api_tokens(user_address);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_address);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp);

