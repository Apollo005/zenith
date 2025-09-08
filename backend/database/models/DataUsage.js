const { query } = require('../database');

class DataUsage {
    static async logDataAccess(logData) {
        const { 
            patient_address, 
            accessed_by, 
            purpose, 
            action, 
            details 
        } = logData;
        
        const text = `
            INSERT INTO data_usage_logs 
            (patient_address, accessed_by, purpose, action, details, access_time, created_at)
            VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
            RETURNING *
        `;
        const values = [patient_address, accessed_by, purpose, action, details];
        const result = await query(text, values);
        return result.rows[0];
    }

    static async getUsageByPatient(patientAddress, limit = 50, offset = 0) {
        const text = `
            SELECT dul.*, up.name as accessed_by_name 
            FROM data_usage_logs dul
            LEFT JOIN user_profiles up ON dul.accessed_by = up.address
            WHERE dul.patient_address = $1 
            ORDER BY dul.access_time DESC 
            LIMIT $2 OFFSET $3
        `;
        const result = await query(text, [patientAddress, limit, offset]);
        return result.rows;
    }

    static async getUsageByAccessor(accessorAddress, limit = 50, offset = 0) {
        const text = `
            SELECT dul.*, up.name as patient_name 
            FROM data_usage_logs dul
            LEFT JOIN user_profiles up ON dul.patient_address = up.address
            WHERE dul.accessed_by = $1 
            ORDER BY dul.access_time DESC 
            LIMIT $2 OFFSET $3
        `;
        const result = await query(text, [accessorAddress, limit, offset]);
        return result.rows;
    }

    static async getUsageCount(patientAddress) {
        const text = `
            SELECT COUNT(*) as usage_count 
            FROM data_usage_logs 
            WHERE patient_address = $1
        `;
        const result = await query(text, [patientAddress]);
        return parseInt(result.rows[0].usage_count);
    }

    static async getUsageCountByTimeRange(patientAddress, startTime, endTime) {
        const text = `
            SELECT COUNT(*) as usage_count 
            FROM data_usage_logs 
            WHERE patient_address = $1 
            AND access_time BETWEEN $2 AND $3
        `;
        const result = await query(text, [patientAddress, startTime, endTime]);
        return parseInt(result.rows[0].usage_count);
    }

    static async getUsageByPurpose(purpose, limit = 50, offset = 0) {
        const text = `
            SELECT dul.*, 
                   up_patient.name as patient_name,
                   up_accessor.name as accessed_by_name
            FROM data_usage_logs dul
            LEFT JOIN user_profiles up_patient ON dul.patient_address = up_patient.address
            LEFT JOIN user_profiles up_accessor ON dul.accessed_by = up_accessor.address
            WHERE dul.purpose = $1 
            ORDER BY dul.access_time DESC 
            LIMIT $2 OFFSET $3
        `;
        const result = await query(text, [purpose, limit, offset]);
        return result.rows;
    }

    static async getUsageStats() {
        const text = `
            SELECT 
                COUNT(*) as total_accesses,
                COUNT(DISTINCT patient_address) as unique_patients,
                COUNT(DISTINCT accessed_by) as unique_accessors,
                purpose,
                COUNT(*) as purpose_count
            FROM data_usage_logs 
            GROUP BY purpose
            ORDER BY purpose_count DESC
        `;
        const result = await query(text);
        return result.rows;
    }

    static async getRecentActivity(limit = 20) {
        const text = `
            SELECT dul.*, 
                   up_patient.name as patient_name,
                   up_accessor.name as accessed_by_name
            FROM data_usage_logs dul
            LEFT JOIN user_profiles up_patient ON dul.patient_address = up_patient.address
            LEFT JOIN user_profiles up_accessor ON dul.accessed_by = up_accessor.address
            ORDER BY dul.access_time DESC 
            LIMIT $1
        `;
        const result = await query(text, [limit]);
        return result.rows;
    }

    static async deleteOldLogs(daysToKeep = 365) {
        const text = `
            DELETE FROM data_usage_logs 
            WHERE access_time < CURRENT_TIMESTAMP - INTERVAL '${daysToKeep} days'
            RETURNING COUNT(*)
        `;
        const result = await query(text);
        return result.rowCount;
    }
}

module.exports = DataUsage;

