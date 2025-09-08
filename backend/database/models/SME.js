const db = require('../database');

class SME {
    /**
     * Create a new SME (Small & Medium Enterprise) profile
     */
    static async create(profileData) {
        const {
            company_address,
            company_name,
            registration_number,
            industry,
            country_code,
            established_year,
            employee_count,
            annual_revenue,
            company_size,
            website_url,
            contact_email,
            contact_phone
        } = profileData;

        const query = `
            INSERT INTO sme_profiles 
            (company_address, company_name, registration_number, industry, country_code, 
             established_year, employee_count, annual_revenue, company_size, website_url, 
             contact_email, contact_phone, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP)
            RETURNING *
        `;

        const values = [
            company_address, company_name, registration_number, industry, country_code,
            established_year, employee_count, annual_revenue, company_size, website_url,
            contact_email, contact_phone
        ];

        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Find SME by company address
     */
    static async findByAddress(company_address) {
        const query = 'SELECT * FROM sme_profiles WHERE company_address = $1';
        const result = await db.query(query, [company_address]);
        return result.rows[0];
    }

    /**
     * Find SME by company name
     */
    static async findByName(company_name) {
        const query = 'SELECT * FROM sme_profiles WHERE company_name ILIKE $1';
        const result = await db.query(query, [`%${company_name}%`]);
        return result.rows;
    }

    /**
     * Update SME profile
     */
    static async update(company_address, updateData) {
        const fields = [];
        const values = [];
        let paramCount = 1;

        Object.keys(updateData).forEach(key => {
            if (updateData[key] !== undefined) {
                fields.push(`${key} = $${paramCount}`);
                values.push(updateData[key]);
                paramCount++;
            }
        });

        if (fields.length === 0) {
            throw new Error('No fields to update');
        }

        fields.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(company_address);

        const query = `
            UPDATE sme_profiles 
            SET ${fields.join(', ')}
            WHERE company_address = $${paramCount}
            RETURNING *
        `;

        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Verify SME (KYC approval)
     */
    static async verify(company_address, kyc_status = 'approved') {
        const query = `
            UPDATE sme_profiles 
            SET is_verified = $1, kyc_status = $2, updated_at = CURRENT_TIMESTAMP
            WHERE company_address = $3
            RETURNING *
        `;
        const result = await db.query(query, [true, kyc_status, company_address]);
        return result.rows[0];
    }

    /**
     * Get SMEs by industry
     */
    static async getByIndustry(industry, limit = 50, offset = 0) {
        const query = `
            SELECT * FROM sme_profiles 
            WHERE industry ILIKE $1 
            ORDER BY created_at DESC 
            LIMIT $2 OFFSET $3
        `;
        const result = await db.query(query, [`%${industry}%`, limit, offset]);
        return result.rows;
    }

    /**
     * Get verified SMEs
     */
    static async getVerified(limit = 50, offset = 0) {
        const query = `
            SELECT * FROM sme_profiles 
            WHERE is_verified = true AND kyc_status = 'approved'
            ORDER BY created_at DESC 
            LIMIT $1 OFFSET $2
        `;
        const result = await db.query(query, [limit, offset]);
        return result.rows;
    }

    /**
     * Get SME statistics
     */
    static async getStats() {
        const query = `
            SELECT 
                COUNT(*) as total_smes,
                COUNT(*) FILTER (WHERE is_verified = true) as verified_smes,
                COUNT(*) FILTER (WHERE kyc_status = 'pending') as pending_verification,
                COUNT(DISTINCT industry) as industries_represented,
                COUNT(DISTINCT country_code) as countries_represented,
                AVG(employee_count) as avg_employee_count,
                SUM(annual_revenue) as total_annual_revenue
            FROM sme_profiles
        `;
        const result = await db.query(query);
        return result.rows[0];
    }

    /**
     * Search SMEs
     */
    static async search(searchTerm, filters = {}, limit = 50, offset = 0) {
        let query = `
            SELECT * FROM sme_profiles 
            WHERE (company_name ILIKE $1 OR industry ILIKE $1 OR country_code ILIKE $1)
        `;
        let values = [`%${searchTerm}%`];
        let paramCount = 2;

        // Add filters
        if (filters.industry) {
            query += ` AND industry = $${paramCount}`;
            values.push(filters.industry);
            paramCount++;
        }

        if (filters.country_code) {
            query += ` AND country_code = $${paramCount}`;
            values.push(filters.country_code);
            paramCount++;
        }

        if (filters.company_size) {
            query += ` AND company_size = $${paramCount}`;
            values.push(filters.company_size);
            paramCount++;
        }

        if (filters.is_verified !== undefined) {
            query += ` AND is_verified = $${paramCount}`;
            values.push(filters.is_verified);
            paramCount++;
        }

        query += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        values.push(limit, offset);

        const result = await db.query(query, values);
        return result.rows;
    }

    /**
     * Delete SME profile
     */
    static async delete(company_address) {
        const query = 'DELETE FROM sme_profiles WHERE company_address = $1 RETURNING *';
        const result = await db.query(query, [company_address]);
        return result.rows[0];
    }

    /**
     * Get SME portfolio summary
     */
    static async getPortfolioSummary(company_address) {
        const query = `
            SELECT 
                sp.*,
                COALESCE(portfolio_stats.total_credits, 0) as total_credits_owned,
                COALESCE(portfolio_stats.total_retired, 0) as total_credits_retired,
                COALESCE(portfolio_stats.portfolio_value, 0) as current_portfolio_value,
                COALESCE(trading_stats.total_purchased, 0) as total_credits_purchased,
                COALESCE(trading_stats.total_spent, 0) as total_spent,
                COALESCE(project_stats.projects_developed, 0) as projects_developed
            FROM sme_profiles sp
            LEFT JOIN (
                SELECT 
                    holder_address,
                    SUM(amount) as total_credits,
                    SUM(CASE WHEN is_retired THEN amount ELSE 0 END) as total_retired,
                    SUM(amount * purchase_price) as portfolio_value
                FROM carbon_portfolios 
                WHERE holder_address = $1
                GROUP BY holder_address
            ) portfolio_stats ON sp.company_address = portfolio_stats.holder_address
            LEFT JOIN (
                SELECT 
                    buyer_address,
                    SUM(amount) as total_purchased,
                    SUM(total_price) as total_spent
                FROM carbon_transactions 
                WHERE buyer_address = $1 AND status = 'confirmed'
                GROUP BY buyer_address
            ) trading_stats ON sp.company_address = trading_stats.buyer_address
            LEFT JOIN (
                SELECT 
                    project_developer,
                    COUNT(*) as projects_developed
                FROM carbon_projects 
                WHERE project_developer = $1
                GROUP BY project_developer
            ) project_stats ON sp.company_address = project_stats.project_developer
            WHERE sp.company_address = $1
        `;
        
        const result = await db.query(query, [company_address]);
        return result.rows[0];
    }
}

module.exports = SME;

