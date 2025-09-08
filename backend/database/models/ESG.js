const db = require('../database');

class ESG {
    /**
     * Create or update ESG profile for a company
     */
    static async createProfile(profileData) {
        const {
            company_address,
            esg_goals,
            baseline_emissions,
            target_emissions,
            target_year,
            renewable_energy_target,
            waste_reduction_target,
            water_efficiency_target,
            social_impact_goals,
            governance_policies,
            next_assessment_due
        } = profileData;

        const query = `
            INSERT INTO esg_profiles 
            (company_address, esg_goals, baseline_emissions, target_emissions, target_year,
             renewable_energy_target, waste_reduction_target, water_efficiency_target,
             social_impact_goals, governance_policies, next_assessment_due, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, CURRENT_TIMESTAMP)
            ON CONFLICT (company_address) 
            DO UPDATE SET
                esg_goals = EXCLUDED.esg_goals,
                baseline_emissions = EXCLUDED.baseline_emissions,
                target_emissions = EXCLUDED.target_emissions,
                target_year = EXCLUDED.target_year,
                renewable_energy_target = EXCLUDED.renewable_energy_target,
                waste_reduction_target = EXCLUDED.waste_reduction_target,
                water_efficiency_target = EXCLUDED.water_efficiency_target,
                social_impact_goals = EXCLUDED.social_impact_goals,
                governance_policies = EXCLUDED.governance_policies,
                next_assessment_due = EXCLUDED.next_assessment_due,
                updated_at = CURRENT_TIMESTAMP
            RETURNING *
        `;

        const values = [
            company_address, esg_goals, baseline_emissions, target_emissions, target_year,
            renewable_energy_target, waste_reduction_target, water_efficiency_target,
            social_impact_goals, governance_policies, next_assessment_due
        ];

        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Get ESG profile by company address
     */
    static async getProfile(company_address) {
        const query = `
            SELECT ep.*, sp.company_name 
            FROM esg_profiles ep
            LEFT JOIN sme_profiles sp ON ep.company_address = sp.company_address
            WHERE ep.company_address = $1
        `;
        const result = await db.query(query, [company_address]);
        return result.rows[0];
    }

    /**
     * Record ESG metrics for a reporting period
     */
    static async recordMetrics(metricsData) {
        const {
            company_address,
            reporting_period,
            environmental_score,
            social_score,
            governance_score,
            carbon_footprint,
            renewable_energy_usage,
            waste_reduction,
            water_usage_efficiency,
            employee_satisfaction_score,
            diversity_index,
            has_esg_policy,
            auditor_address,
            audit_report_hash
        } = metricsData;

        // Calculate overall score (weighted average)
        const overall_score = Math.round(
            (environmental_score * 0.4) + (social_score * 0.3) + (governance_score * 0.3)
        );

        const query = `
            INSERT INTO esg_metrics 
            (company_address, reporting_period, environmental_score, social_score, 
             governance_score, overall_score, carbon_footprint, renewable_energy_usage,
             waste_reduction, water_usage_efficiency, employee_satisfaction_score,
             diversity_index, has_esg_policy, auditor_address, audit_report_hash)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
            RETURNING *
        `;

        const values = [
            company_address, reporting_period, environmental_score, social_score,
            governance_score, overall_score, carbon_footprint, renewable_energy_usage,
            waste_reduction, water_usage_efficiency, employee_satisfaction_score,
            diversity_index, has_esg_policy, auditor_address, audit_report_hash
        ];

        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Get latest ESG metrics for a company
     */
    static async getLatestMetrics(company_address) {
        const query = `
            SELECT em.*, sp.company_name,
                   auditor.company_name as auditor_name
            FROM esg_metrics em
            LEFT JOIN sme_profiles sp ON em.company_address = sp.company_address
            LEFT JOIN sme_profiles auditor ON em.auditor_address = auditor.company_address
            WHERE em.company_address = $1
            ORDER BY em.created_at DESC
            LIMIT 1
        `;
        const result = await db.query(query, [company_address]);
        return result.rows[0];
    }

    /**
     * Get ESG metrics history for a company
     */
    static async getMetricsHistory(company_address, limit = 12, offset = 0) {
        const query = `
            SELECT * FROM esg_metrics 
            WHERE company_address = $1
            ORDER BY created_at DESC
            LIMIT $2 OFFSET $3
        `;
        const result = await db.query(query, [company_address, limit, offset]);
        return result.rows;
    }

    /**
     * Verify ESG metrics
     */
    static async verifyMetrics(metrics_id, is_verified) {
        const query = `
            UPDATE esg_metrics 
            SET is_verified = $1
            WHERE id = $2
            RETURNING *
        `;
        const result = await db.query(query, [is_verified, metrics_id]);
        return result.rows[0];
    }

    /**
     * Create ESG compliance report
     */
    static async createReport(reportData) {
        const {
            company_address,
            report_type,
            reporting_period,
            submission_deadline,
            report_data,
            document_hash
        } = reportData;

        const query = `
            INSERT INTO esg_reports 
            (company_address, report_type, reporting_period, submission_deadline,
             report_data, document_hash, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
            RETURNING *
        `;

        const values = [
            company_address, report_type, reporting_period, submission_deadline,
            JSON.stringify(report_data), document_hash
        ];

        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Submit ESG report
     */
    static async submitReport(report_id) {
        const query = `
            UPDATE esg_reports 
            SET report_status = 'submitted', submitted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING *
        `;
        const result = await db.query(query, [report_id]);
        return result.rows[0];
    }

    /**
     * Review ESG report
     */
    static async reviewReport(report_id, reviewer_address, status, review_notes, compliance_score) {
        const query = `
            UPDATE esg_reports 
            SET report_status = $1, reviewer_address = $2, review_notes = $3, 
                compliance_score = $4, updated_at = CURRENT_TIMESTAMP
            WHERE id = $5
            RETURNING *
        `;
        const result = await db.query(query, [status, reviewer_address, review_notes, compliance_score, report_id]);
        return result.rows[0];
    }

    /**
     * Get company ESG reports
     */
    static async getReports(company_address, limit = 20, offset = 0) {
        const query = `
            SELECT er.*, 
                   reviewer.company_name as reviewer_name
            FROM esg_reports er
            LEFT JOIN sme_profiles reviewer ON er.reviewer_address = reviewer.company_address
            WHERE er.company_address = $1
            ORDER BY er.created_at DESC
            LIMIT $2 OFFSET $3
        `;
        const result = await db.query(query, [company_address, limit, offset]);
        return result.rows;
    }

    /**
     * Get pending reports for review
     */
    static async getPendingReports(limit = 50, offset = 0) {
        const query = `
            SELECT er.*, sp.company_name
            FROM esg_reports er
            LEFT JOIN sme_profiles sp ON er.company_address = sp.company_address
            WHERE er.report_status = 'submitted'
            ORDER BY er.submitted_at ASC
            LIMIT $1 OFFSET $2
        `;
        const result = await db.query(query, [limit, offset]);
        return result.rows;
    }

    /**
     * Get ESG leaderboard
     */
    static async getESGLeaderboard(limit = 50) {
        const query = `
            SELECT em.company_address, sp.company_name, sp.industry,
                   em.overall_score, em.environmental_score, em.social_score, em.governance_score,
                   em.carbon_footprint, em.reporting_period, em.created_at,
                   ROW_NUMBER() OVER (ORDER BY em.overall_score DESC) as rank
            FROM esg_metrics em
            INNER JOIN (
                SELECT company_address, MAX(created_at) as latest_date
                FROM esg_metrics
                WHERE is_verified = true
                GROUP BY company_address
            ) latest ON em.company_address = latest.company_address 
                      AND em.created_at = latest.latest_date
            LEFT JOIN sme_profiles sp ON em.company_address = sp.company_address
            WHERE sp.is_verified = true
            ORDER BY em.overall_score DESC
            LIMIT $1
        `;
        const result = await db.query(query, [limit]);
        return result.rows;
    }

    /**
     * Get ESG statistics by industry
     */
    static async getIndustryStats() {
        const query = `
            SELECT sp.industry,
                   COUNT(*) as company_count,
                   AVG(em.overall_score) as avg_overall_score,
                   AVG(em.environmental_score) as avg_environmental_score,
                   AVG(em.social_score) as avg_social_score,
                   AVG(em.governance_score) as avg_governance_score,
                   AVG(em.carbon_footprint) as avg_carbon_footprint
            FROM esg_metrics em
            INNER JOIN (
                SELECT company_address, MAX(created_at) as latest_date
                FROM esg_metrics
                WHERE is_verified = true
                GROUP BY company_address
            ) latest ON em.company_address = latest.company_address 
                      AND em.created_at = latest.latest_date
            LEFT JOIN sme_profiles sp ON em.company_address = sp.company_address
            WHERE sp.is_verified = true AND sp.industry IS NOT NULL
            GROUP BY sp.industry
            ORDER BY avg_overall_score DESC
        `;
        const result = await db.query(query);
        return result.rows;
    }

    /**
     * Get carbon emission trends
     */
    static async getCarbonTrends(company_address, months = 12) {
        const query = `
            SELECT 
                reporting_period,
                carbon_footprint,
                renewable_energy_usage,
                created_at
            FROM esg_metrics 
            WHERE company_address = $1
            AND created_at > NOW() - INTERVAL '${months} months'
            ORDER BY created_at ASC
        `;
        const result = await db.query(query, [company_address]);
        return result.rows;
    }

    /**
     * Calculate ESG progress
     */
    static async calculateProgress(company_address) {
        const query = `
            SELECT 
                ep.baseline_emissions,
                ep.target_emissions,
                ep.target_year,
                ep.renewable_energy_target,
                ep.waste_reduction_target,
                em.carbon_footprint as current_emissions,
                em.renewable_energy_usage as current_renewable,
                em.waste_reduction as current_waste_reduction,
                em.overall_score as current_score
            FROM esg_profiles ep
            LEFT JOIN (
                SELECT DISTINCT ON (company_address) 
                    company_address, carbon_footprint, renewable_energy_usage, 
                    waste_reduction, overall_score, created_at
                FROM esg_metrics 
                WHERE company_address = $1 AND is_verified = true
                ORDER BY company_address, created_at DESC
            ) em ON ep.company_address = em.company_address
            WHERE ep.company_address = $1
        `;
        const result = await db.query(query, [company_address]);
        
        if (result.rows.length === 0) {
            return null;
        }

        const data = result.rows[0];
        
        // Calculate progress percentages
        const emissions_reduction_progress = data.baseline_emissions && data.target_emissions && data.current_emissions
            ? Math.max(0, ((data.baseline_emissions - data.current_emissions) / (data.baseline_emissions - data.target_emissions)) * 100)
            : 0;

        const renewable_energy_progress = data.renewable_energy_target && data.current_renewable
            ? Math.min(100, (data.current_renewable / data.renewable_energy_target) * 100)
            : 0;

        const waste_reduction_progress = data.waste_reduction_target && data.current_waste_reduction
            ? Math.min(100, (data.current_waste_reduction / data.waste_reduction_target) * 100)
            : 0;

        return {
            ...data,
            emissions_reduction_progress: Math.round(emissions_reduction_progress),
            renewable_energy_progress: Math.round(renewable_energy_progress),
            waste_reduction_progress: Math.round(waste_reduction_progress),
            years_to_target: data.target_year ? data.target_year - new Date().getFullYear() : null
        };
    }

    /**
     * Get companies needing assessment
     */
    static async getCompaniesNeedingAssessment() {
        const query = `
            SELECT ep.company_address, sp.company_name, sp.industry,
                   ep.next_assessment_due, ep.last_assessment_date
            FROM esg_profiles ep
            LEFT JOIN sme_profiles sp ON ep.company_address = sp.company_address
            WHERE ep.next_assessment_due <= NOW() + INTERVAL '30 days'
            OR ep.last_assessment_date IS NULL
            OR ep.last_assessment_date < NOW() - INTERVAL '1 year'
            ORDER BY ep.next_assessment_due ASC NULLS FIRST
        `;
        const result = await db.query(query);
        return result.rows;
    }

    /**
     * Update assessment date
     */
    static async updateAssessmentDate(company_address, assessment_date, next_due_date) {
        const query = `
            UPDATE esg_profiles 
            SET last_assessment_date = $1, next_assessment_due = $2, updated_at = CURRENT_TIMESTAMP
            WHERE company_address = $3
            RETURNING *
        `;
        const result = await db.query(query, [assessment_date, next_due_date, company_address]);
        return result.rows[0];
    }

    /**
     * Get ESG benchmark data
     */
    static async getBenchmarkData(industry = null, company_size = null) {
        let query = `
            SELECT 
                COUNT(*) as sample_size,
                AVG(em.overall_score) as avg_score,
                PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY em.overall_score) as score_25th,
                PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY em.overall_score) as score_median,
                PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY em.overall_score) as score_75th,
                AVG(em.environmental_score) as avg_environmental,
                AVG(em.social_score) as avg_social,
                AVG(em.governance_score) as avg_governance,
                AVG(em.carbon_footprint) as avg_carbon_footprint
            FROM esg_metrics em
            INNER JOIN (
                SELECT company_address, MAX(created_at) as latest_date
                FROM esg_metrics
                WHERE is_verified = true
                GROUP BY company_address
            ) latest ON em.company_address = latest.company_address 
                      AND em.created_at = latest.latest_date
            LEFT JOIN sme_profiles sp ON em.company_address = sp.company_address
            WHERE sp.is_verified = true
        `;
        
        const values = [];
        let paramCount = 1;

        if (industry) {
            query += ` AND sp.industry = $${paramCount}`;
            values.push(industry);
            paramCount++;
        }

        if (company_size) {
            query += ` AND sp.company_size = $${paramCount}`;
            values.push(company_size);
            paramCount++;
        }

        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Get ESG report by ID
     */
    static async getReportById(report_id) {
        const query = `
            SELECT er.*, sp.company_name,
                   reviewer.company_name as reviewer_name
            FROM esg_reports er
            LEFT JOIN sme_profiles sp ON er.company_address = sp.company_address
            LEFT JOIN sme_profiles reviewer ON er.reviewer_address = reviewer.company_address
            WHERE er.id = $1
        `;
        const result = await db.query(query, [report_id]);
        return result.rows[0];
    }
}

module.exports = ESG;

