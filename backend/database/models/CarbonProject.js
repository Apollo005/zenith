const db = require('../database');

class CarbonProject {
    /**
     * Create a new carbon offset project
     */
    static async create(projectData) {
        const {
            project_id,
            project_name,
            project_developer,
            location,
            country_code,
            project_type,
            methodology,
            verification_standard,
            estimated_credits,
            vintage_year,
            project_start_date,
            project_end_date,
            project_documents_hash
        } = projectData;

        const query = `
            INSERT INTO carbon_projects 
            (project_id, project_name, project_developer, location, country_code, 
             project_type, methodology, verification_standard, estimated_credits, 
             vintage_year, project_start_date, project_end_date, project_documents_hash, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, CURRENT_TIMESTAMP)
            RETURNING *
        `;

        const values = [
            project_id, project_name, project_developer, location, country_code,
            project_type, methodology, verification_standard, estimated_credits,
            vintage_year, project_start_date, project_end_date, project_documents_hash
        ];

        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Find project by ID
     */
    static async findById(id) {
        const query = 'SELECT * FROM carbon_projects WHERE id = $1';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    /**
     * Find project by external project ID
     */
    static async findByProjectId(project_id) {
        const query = 'SELECT * FROM carbon_projects WHERE project_id = $1';
        const result = await db.query(query, [project_id]);
        return result.rows[0];
    }

    /**
     * Update project status
     */
    static async updateStatus(id, status, verifier_address = null) {
        const query = `
            UPDATE carbon_projects 
            SET status = $1, verifier_address = $2, updated_at = CURRENT_TIMESTAMP
            WHERE id = $3
            RETURNING *
        `;
        const result = await db.query(query, [status, verifier_address, id]);
        return result.rows[0];
    }

    /**
     * Verify project and set verified credits
     */
    static async verify(id, verified_credits, verifier_address) {
        const query = `
            UPDATE carbon_projects 
            SET status = 'verified', 
                verified_credits = $1, 
                verifier_address = $2, 
                verification_date = CURRENT_TIMESTAMP,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $3
            RETURNING *
        `;
        const result = await db.query(query, [verified_credits, verifier_address, id]);
        return result.rows[0];
    }

    /**
     * Update issued credits (when tokens are minted)
     */
    static async updateIssuedCredits(id, issued_credits) {
        const query = `
            UPDATE carbon_projects 
            SET issued_credits = $1, updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `;
        const result = await db.query(query, [issued_credits, id]);
        return result.rows[0];
    }

    /**
     * Update retired credits (when tokens are burned)
     */
    static async updateRetiredCredits(id, retired_credits) {
        const query = `
            UPDATE carbon_projects 
            SET retired_credits = $1, updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `;
        const result = await db.query(query, [retired_credits, id]);
        return result.rows[0];
    }

    /**
     * Get projects by developer
     */
    static async getByDeveloper(developer_address, limit = 50, offset = 0) {
        const query = `
            SELECT * FROM carbon_projects 
            WHERE project_developer = $1 
            ORDER BY created_at DESC 
            LIMIT $2 OFFSET $3
        `;
        const result = await db.query(query, [developer_address, limit, offset]);
        return result.rows;
    }

    /**
     * Get projects by status
     */
    static async getByStatus(status, limit = 50, offset = 0) {
        const query = `
            SELECT cp.*, sp.company_name 
            FROM carbon_projects cp
            LEFT JOIN sme_profiles sp ON cp.project_developer = sp.company_address
            WHERE cp.status = $1 
            ORDER BY cp.created_at DESC 
            LIMIT $2 OFFSET $3
        `;
        const result = await db.query(query, [status, limit, offset]);
        return result.rows;
    }

    /**
     * Get verified projects with available credits
     */
    static async getAvailableCredits(limit = 50, offset = 0) {
        const query = `
            SELECT cp.*, sp.company_name,
                   (cp.verified_credits - cp.issued_credits) as available_credits
            FROM carbon_projects cp
            LEFT JOIN sme_profiles sp ON cp.project_developer = sp.company_address
            WHERE cp.status = 'verified' 
            AND (cp.verified_credits - cp.issued_credits) > 0
            ORDER BY cp.verification_date DESC 
            LIMIT $1 OFFSET $2
        `;
        const result = await db.query(query, [limit, offset]);
        return result.rows;
    }

    /**
     * Search projects
     */
    static async search(searchTerm, filters = {}, limit = 50, offset = 0) {
        let query = `
            SELECT cp.*, sp.company_name 
            FROM carbon_projects cp
            LEFT JOIN sme_profiles sp ON cp.project_developer = sp.company_address
            WHERE (cp.project_name ILIKE $1 OR cp.location ILIKE $1 OR cp.project_type ILIKE $1)
        `;
        let values = [`%${searchTerm}%`];
        let paramCount = 2;

        // Add filters
        if (filters.project_type) {
            query += ` AND cp.project_type = $${paramCount}`;
            values.push(filters.project_type);
            paramCount++;
        }

        if (filters.verification_standard) {
            query += ` AND cp.verification_standard = $${paramCount}`;
            values.push(filters.verification_standard);
            paramCount++;
        }

        if (filters.country_code) {
            query += ` AND cp.country_code = $${paramCount}`;
            values.push(filters.country_code);
            paramCount++;
        }

        if (filters.vintage_year) {
            query += ` AND cp.vintage_year = $${paramCount}`;
            values.push(filters.vintage_year);
            paramCount++;
        }

        if (filters.status) {
            query += ` AND cp.status = $${paramCount}`;
            values.push(filters.status);
            paramCount++;
        }

        query += ` ORDER BY cp.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        values.push(limit, offset);

        const result = await db.query(query, values);
        return result.rows;
    }

    /**
     * Get project statistics
     */
    static async getStats() {
        const query = `
            SELECT 
                COUNT(*) as total_projects,
                COUNT(*) FILTER (WHERE status = 'verified') as verified_projects,
                COUNT(*) FILTER (WHERE status = 'under_review') as under_review,
                COUNT(*) FILTER (WHERE status = 'submitted') as submitted,
                COUNT(DISTINCT project_type) as project_types,
                COUNT(DISTINCT verification_standard) as standards_used,
                COUNT(DISTINCT country_code) as countries,
                SUM(estimated_credits) as total_estimated_credits,
                SUM(verified_credits) as total_verified_credits,
                SUM(issued_credits) as total_issued_credits,
                SUM(retired_credits) as total_retired_credits,
                AVG(verified_credits) as avg_project_size
            FROM carbon_projects
        `;
        const result = await db.query(query);
        return result.rows[0];
    }

    /**
     * Get projects by type aggregation
     */
    static async getProjectTypeStats() {
        const query = `
            SELECT 
                project_type,
                COUNT(*) as project_count,
                SUM(estimated_credits) as total_estimated,
                SUM(verified_credits) as total_verified,
                SUM(issued_credits) as total_issued,
                AVG(verified_credits) as avg_size
            FROM carbon_projects
            WHERE status = 'verified'
            GROUP BY project_type
            ORDER BY total_verified DESC
        `;
        const result = await db.query(query);
        return result.rows;
    }

    /**
     * Get project details with verifications
     */
    static async getProjectWithVerifications(id) {
        const projectQuery = `
            SELECT cp.*, sp.company_name, sp.industry
            FROM carbon_projects cp
            LEFT JOIN sme_profiles sp ON cp.project_developer = sp.company_address
            WHERE cp.id = $1
        `;
        
        const verificationsQuery = `
            SELECT * FROM project_verifications 
            WHERE project_id = $1 
            ORDER BY created_at DESC
        `;

        const [projectResult, verificationsResult] = await Promise.all([
            db.query(projectQuery, [id]),
            db.query(verificationsQuery, [id])
        ]);

        if (projectResult.rows.length === 0) {
            return null;
        }

        return {
            ...projectResult.rows[0],
            verifications: verificationsResult.rows
        };
    }

    /**
     * Add verification record
     */
    static async addVerification(verificationData) {
        const {
            project_id,
            verifier_address,
            audit_type,
            verification_standard,
            credits_verified,
            verification_notes,
            audit_report_hash,
            verification_status
        } = verificationData;

        const query = `
            INSERT INTO project_verifications 
            (project_id, verifier_address, audit_type, verification_standard, 
             credits_verified, verification_notes, audit_report_hash, verification_status)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *
        `;

        const values = [
            project_id, verifier_address, audit_type, verification_standard,
            credits_verified, verification_notes, audit_report_hash, verification_status
        ];

        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Update verification status
     */
    static async updateVerificationStatus(verification_id, status, verified_at = null) {
        const query = `
            UPDATE project_verifications 
            SET verification_status = $1, verified_at = $2
            WHERE id = $3
            RETURNING *
        `;
        const result = await db.query(query, [status, verified_at || new Date(), verification_id]);
        return result.rows[0];
    }

    /**
     * Get trending projects (most traded)
     */
    static async getTrendingProjects(limit = 10) {
        const query = `
            SELECT 
                cp.*,
                sp.company_name,
                COUNT(ct.id) as transaction_count,
                SUM(ct.amount) as total_traded,
                AVG(ct.price_per_credit) as avg_price,
                MAX(ct.created_at) as last_trade
            FROM carbon_projects cp
            LEFT JOIN sme_profiles sp ON cp.project_developer = sp.company_address
            LEFT JOIN carbon_transactions ct ON cp.id = ct.project_id
            WHERE cp.status = 'verified' 
            AND ct.status = 'confirmed'
            AND ct.created_at > NOW() - INTERVAL '30 days'
            GROUP BY cp.id, sp.company_name
            ORDER BY total_traded DESC, transaction_count DESC
            LIMIT $1
        `;
        const result = await db.query(query, [limit]);
        return result.rows;
    }

    /**
     * Delete project
     */
    static async delete(id) {
        const query = 'DELETE FROM carbon_projects WHERE id = $1 RETURNING *';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }
}

module.exports = CarbonProject;

