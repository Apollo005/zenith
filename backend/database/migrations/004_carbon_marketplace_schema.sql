-- Carbon Credit Marketplace Database Schema Migration
-- This migration transforms the consent-based system into a carbon credit marketplace

-- ============================================================================
-- SME (Small & Medium Enterprise) Management Tables
-- ============================================================================

-- Company profiles for SMEs participating in carbon trading
CREATE TABLE IF NOT EXISTS sme_profiles (
    id SERIAL PRIMARY KEY,
    company_address VARCHAR(42) UNIQUE NOT NULL, -- Ethereum address
    company_name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(100),
    industry VARCHAR(100),
    country_code VARCHAR(3),
    established_year INTEGER,
    employee_count INTEGER,
    annual_revenue BIGINT, -- in USD cents
    company_size VARCHAR(20) CHECK (company_size IN ('micro', 'small', 'medium')),
    website_url VARCHAR(255),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),
    is_verified BOOLEAN DEFAULT FALSE,
    kyc_status VARCHAR(20) DEFAULT 'pending' CHECK (kyc_status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- ESG (Environmental, Social, Governance) Management
-- ============================================================================

-- ESG goals and targets for companies
CREATE TABLE IF NOT EXISTS esg_profiles (
    id SERIAL PRIMARY KEY,
    company_address VARCHAR(42) REFERENCES sme_profiles(company_address) ON DELETE CASCADE,
    esg_goals TEXT,
    baseline_emissions DECIMAL(15, 6), -- tons CO2 equivalent
    target_emissions DECIMAL(15, 6), -- tons CO2 equivalent
    target_year INTEGER,
    renewable_energy_target DECIMAL(5, 2), -- percentage
    waste_reduction_target DECIMAL(5, 2), -- percentage
    water_efficiency_target DECIMAL(5, 2), -- percentage
    social_impact_goals TEXT,
    governance_policies TEXT,
    last_assessment_date TIMESTAMP,
    next_assessment_due TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ESG metrics and scoring
CREATE TABLE IF NOT EXISTS esg_metrics (
    id SERIAL PRIMARY KEY,
    company_address VARCHAR(42) REFERENCES sme_profiles(company_address) ON DELETE CASCADE,
    reporting_period VARCHAR(20), -- Q1-2024, 2024, etc.
    environmental_score INTEGER CHECK (environmental_score >= 0 AND environmental_score <= 100),
    social_score INTEGER CHECK (social_score >= 0 AND social_score <= 100),
    governance_score INTEGER CHECK (governance_score >= 0 AND governance_score <= 100),
    overall_score INTEGER CHECK (overall_score >= 0 AND overall_score <= 100),
    carbon_footprint DECIMAL(15, 6), -- tons CO2 equivalent
    renewable_energy_usage DECIMAL(5, 2), -- percentage
    waste_reduction DECIMAL(5, 2), -- percentage
    water_usage_efficiency DECIMAL(5, 2), -- percentage
    employee_satisfaction_score INTEGER CHECK (employee_satisfaction_score >= 0 AND employee_satisfaction_score <= 100),
    diversity_index DECIMAL(5, 2), -- percentage
    has_esg_policy BOOLEAN DEFAULT FALSE,
    auditor_address VARCHAR(42),
    audit_report_hash VARCHAR(100), -- IPFS hash
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Carbon Credit Projects and Registry
-- ============================================================================

-- Carbon offset projects
CREATE TABLE IF NOT EXISTS carbon_projects (
    id SERIAL PRIMARY KEY,
    project_id VARCHAR(50) UNIQUE NOT NULL, -- External project ID
    project_name VARCHAR(255) NOT NULL,
    project_developer VARCHAR(42) REFERENCES sme_profiles(company_address),
    location VARCHAR(255),
    country_code VARCHAR(3),
    project_type VARCHAR(100), -- renewable_energy, forestry, industrial, etc.
    methodology VARCHAR(255),
    verification_standard VARCHAR(50), -- VCS, Gold Standard, CDM, etc.
    estimated_credits DECIMAL(15, 6), -- tons CO2 equivalent
    verified_credits DECIMAL(15, 6) DEFAULT 0,
    issued_credits DECIMAL(15, 6) DEFAULT 0,
    retired_credits DECIMAL(15, 6) DEFAULT 0,
    vintage_year INTEGER,
    project_start_date DATE,
    project_end_date DATE,
    status VARCHAR(20) DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'verified', 'rejected', 'suspended', 'retired')),
    verification_date TIMESTAMP,
    verifier_address VARCHAR(42),
    project_documents_hash VARCHAR(100), -- IPFS hash
    monitoring_report_hash VARCHAR(100), -- IPFS hash
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Project verification and audit trail
CREATE TABLE IF NOT EXISTS project_verifications (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES carbon_projects(id) ON DELETE CASCADE,
    verifier_address VARCHAR(42) NOT NULL,
    audit_type VARCHAR(50), -- initial, monitoring, verification
    verification_standard VARCHAR(50),
    credits_verified DECIMAL(15, 6),
    verification_notes TEXT,
    audit_report_hash VARCHAR(100), -- IPFS hash
    verification_status VARCHAR(20) CHECK (verification_status IN ('pending', 'approved', 'rejected')),
    verified_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Carbon Credit Marketplace
-- ============================================================================

-- Carbon credit listings on the marketplace
CREATE TABLE IF NOT EXISTS marketplace_listings (
    id SERIAL PRIMARY KEY,
    listing_id INTEGER UNIQUE NOT NULL, -- From smart contract
    seller_address VARCHAR(42) REFERENCES sme_profiles(company_address),
    project_id INTEGER REFERENCES carbon_projects(id),
    amount DECIMAL(15, 6) NOT NULL, -- tons CO2 equivalent
    price_per_credit DECIMAL(18, 6) NOT NULL, -- in ETH wei
    listing_type VARCHAR(20) CHECK (listing_type IN ('fixed', 'auction', 'bulk')),
    currency VARCHAR(10) DEFAULT 'ETH',
    is_active BOOLEAN DEFAULT TRUE,
    expiry_date TIMESTAMP,
    total_value DECIMAL(18, 6), -- calculated field
    listing_hash VARCHAR(66), -- transaction hash
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Marketplace transactions
CREATE TABLE IF NOT EXISTS carbon_transactions (
    id SERIAL PRIMARY KEY,
    transaction_hash VARCHAR(66) UNIQUE NOT NULL,
    listing_id INTEGER REFERENCES marketplace_listings(id),
    buyer_address VARCHAR(42),
    seller_address VARCHAR(42),
    project_id INTEGER REFERENCES carbon_projects(id),
    amount DECIMAL(15, 6) NOT NULL, -- tons CO2 equivalent
    price_per_credit DECIMAL(18, 6) NOT NULL,
    total_price DECIMAL(18, 6) NOT NULL,
    marketplace_fee DECIMAL(18, 6),
    transaction_type VARCHAR(20) CHECK (transaction_type IN ('purchase', 'auction_win', 'retirement')),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
    block_number BIGINT,
    gas_used BIGINT,
    gas_price DECIMAL(18, 6),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Auction System
-- ============================================================================

-- Carbon credit auctions
CREATE TABLE IF NOT EXISTS carbon_auctions (
    id SERIAL PRIMARY KEY,
    auction_id INTEGER UNIQUE NOT NULL, -- From smart contract
    listing_id INTEGER REFERENCES marketplace_listings(id),
    seller_address VARCHAR(42) REFERENCES sme_profiles(company_address),
    project_id INTEGER REFERENCES carbon_projects(id),
    amount DECIMAL(15, 6) NOT NULL,
    starting_price DECIMAL(18, 6) NOT NULL,
    current_bid DECIMAL(18, 6) DEFAULT 0,
    current_bidder VARCHAR(42),
    bid_increment DECIMAL(18, 6),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    is_finalized BOOLEAN DEFAULT FALSE,
    winner_address VARCHAR(42),
    final_price DECIMAL(18, 6),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Auction bids
CREATE TABLE IF NOT EXISTS auction_bids (
    id SERIAL PRIMARY KEY,
    auction_id INTEGER REFERENCES carbon_auctions(auction_id),
    bidder_address VARCHAR(42) NOT NULL,
    bid_amount DECIMAL(18, 6) NOT NULL,
    bid_hash VARCHAR(66), -- transaction hash
    is_winning_bid BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Carbon Credit Portfolio Management
-- ============================================================================

-- Individual carbon credit holdings
CREATE TABLE IF NOT EXISTS carbon_portfolios (
    id SERIAL PRIMARY KEY,
    holder_address VARCHAR(42) REFERENCES sme_profiles(company_address),
    project_id INTEGER REFERENCES carbon_projects(id),
    amount DECIMAL(15, 6) NOT NULL, -- tons CO2 equivalent
    purchase_price DECIMAL(18, 6),
    purchase_date TIMESTAMP,
    purchase_tx_hash VARCHAR(66),
    vintage_year INTEGER,
    is_retired BOOLEAN DEFAULT FALSE,
    retirement_reason TEXT,
    retirement_date TIMESTAMP,
    retirement_tx_hash VARCHAR(66),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Portfolio analytics and tracking
CREATE TABLE IF NOT EXISTS portfolio_analytics (
    id SERIAL PRIMARY KEY,
    holder_address VARCHAR(42) REFERENCES sme_profiles(company_address),
    period_start DATE,
    period_end DATE,
    total_credits_purchased DECIMAL(15, 6),
    total_credits_retired DECIMAL(15, 6),
    total_spent DECIMAL(18, 6),
    average_price_per_credit DECIMAL(18, 6),
    co2_offset_achieved DECIMAL(15, 6), -- tons CO2
    offset_percentage DECIMAL(5, 2), -- percentage of emissions offset
    portfolio_value DECIMAL(18, 6), -- current market value
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Real-time Data and Analytics
-- ============================================================================

-- Market price tracking
CREATE TABLE IF NOT EXISTS market_prices (
    id SERIAL PRIMARY KEY,
    project_type VARCHAR(100),
    verification_standard VARCHAR(50),
    vintage_year INTEGER,
    region VARCHAR(100),
    average_price DECIMAL(18, 6), -- price per credit in ETH
    volume_traded DECIMAL(15, 6), -- tons CO2
    trade_count INTEGER,
    price_change_24h DECIMAL(5, 2), -- percentage
    recorded_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trading activity logs
CREATE TABLE IF NOT EXISTS trading_activity_logs (
    id SERIAL PRIMARY KEY,
    user_address VARCHAR(42) NOT NULL,
    activity_type VARCHAR(50), -- purchase, sale, listing, bid, retirement
    project_id INTEGER REFERENCES carbon_projects(id),
    amount DECIMAL(15, 6),
    price DECIMAL(18, 6),
    transaction_hash VARCHAR(66),
    details JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Compliance and Reporting
-- ============================================================================

-- ESG compliance reports
CREATE TABLE IF NOT EXISTS esg_reports (
    id SERIAL PRIMARY KEY,
    company_address VARCHAR(42) REFERENCES sme_profiles(company_address),
    report_type VARCHAR(50), -- annual, quarterly, voluntary
    reporting_period VARCHAR(20),
    submission_deadline DATE,
    submitted_at TIMESTAMP,
    report_status VARCHAR(20) DEFAULT 'draft' CHECK (report_status IN ('draft', 'submitted', 'approved', 'rejected')),
    report_data JSONB, -- Structured ESG data
    document_hash VARCHAR(100), -- IPFS hash
    reviewer_address VARCHAR(42),
    review_notes TEXT,
    compliance_score INTEGER CHECK (compliance_score >= 0 AND compliance_score <= 100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Carbon offset certificates
CREATE TABLE IF NOT EXISTS offset_certificates (
    id SERIAL PRIMARY KEY,
    certificate_id VARCHAR(100) UNIQUE NOT NULL,
    holder_address VARCHAR(42) REFERENCES sme_profiles(company_address),
    project_id INTEGER REFERENCES carbon_projects(id),
    credits_retired DECIMAL(15, 6),
    retirement_reason TEXT,
    retirement_date TIMESTAMP,
    certificate_hash VARCHAR(100), -- IPFS hash of certificate
    blockchain_proof VARCHAR(66), -- transaction hash
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Create Indexes for Performance
-- ============================================================================

-- Company and address indexes
CREATE INDEX IF NOT EXISTS idx_sme_profiles_address ON sme_profiles(company_address);
CREATE INDEX IF NOT EXISTS idx_sme_profiles_verified ON sme_profiles(is_verified);
CREATE INDEX IF NOT EXISTS idx_sme_profiles_industry ON sme_profiles(industry);

-- Project indexes
CREATE INDEX IF NOT EXISTS idx_carbon_projects_developer ON carbon_projects(project_developer);
CREATE INDEX IF NOT EXISTS idx_carbon_projects_status ON carbon_projects(status);
CREATE INDEX IF NOT EXISTS idx_carbon_projects_type ON carbon_projects(project_type);
CREATE INDEX IF NOT EXISTS idx_carbon_projects_vintage ON carbon_projects(vintage_year);

-- Marketplace indexes
CREATE INDEX IF NOT EXISTS idx_marketplace_listings_seller ON marketplace_listings(seller_address);
CREATE INDEX IF NOT EXISTS idx_marketplace_listings_active ON marketplace_listings(is_active);
CREATE INDEX IF NOT EXISTS idx_marketplace_listings_type ON marketplace_listings(listing_type);

-- Transaction indexes
CREATE INDEX IF NOT EXISTS idx_carbon_transactions_buyer ON carbon_transactions(buyer_address);
CREATE INDEX IF NOT EXISTS idx_carbon_transactions_seller ON carbon_transactions(seller_address);
CREATE INDEX IF NOT EXISTS idx_carbon_transactions_hash ON carbon_transactions(transaction_hash);
CREATE INDEX IF NOT EXISTS idx_carbon_transactions_date ON carbon_transactions(created_at);

-- Auction indexes
CREATE INDEX IF NOT EXISTS idx_carbon_auctions_seller ON carbon_auctions(seller_address);
CREATE INDEX IF NOT EXISTS idx_carbon_auctions_active ON carbon_auctions(is_active);
CREATE INDEX IF NOT EXISTS idx_carbon_auctions_end_time ON carbon_auctions(end_time);

-- Portfolio indexes
CREATE INDEX IF NOT EXISTS idx_carbon_portfolios_holder ON carbon_portfolios(holder_address);
CREATE INDEX IF NOT EXISTS idx_carbon_portfolios_project ON carbon_portfolios(project_id);
CREATE INDEX IF NOT EXISTS idx_carbon_portfolios_retired ON carbon_portfolios(is_retired);

-- Analytics indexes
CREATE INDEX IF NOT EXISTS idx_trading_activity_user ON trading_activity_logs(user_address);
CREATE INDEX IF NOT EXISTS idx_trading_activity_type ON trading_activity_logs(activity_type);
CREATE INDEX IF NOT EXISTS idx_trading_activity_date ON trading_activity_logs(created_at);

-- ESG indexes
CREATE INDEX IF NOT EXISTS idx_esg_metrics_company ON esg_metrics(company_address);
CREATE INDEX IF NOT EXISTS idx_esg_metrics_period ON esg_metrics(reporting_period);
CREATE INDEX IF NOT EXISTS idx_esg_reports_company ON esg_reports(company_address);
CREATE INDEX IF NOT EXISTS idx_esg_reports_status ON esg_reports(report_status);

