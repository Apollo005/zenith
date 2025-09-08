const { query } = require('../database');

class Consent {
    static async createConsentRecord(consentData) {
        const { 
            patient_address, 
            granted, 
            consent_scope, 
            consent_purpose, 
            granted_by, 
            end_time 
        } = consentData;
        
        const text = `
            INSERT INTO consent_history 
            (patient_address, granted, consent_scope, consent_purpose, granted_by, end_time, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
            RETURNING *
        `;
        const values = [patient_address, granted, consent_scope, consent_purpose, granted_by, end_time];
        const result = await query(text, values);
        return result.rows[0];
    }

    static async getConsentHistory(patientAddress, limit = 50, offset = 0) {
        const text = `
            SELECT * FROM consent_history 
            WHERE patient_address = $1 
            ORDER BY start_time DESC 
            LIMIT $2 OFFSET $3
        `;
        const result = await query(text, [patientAddress, limit, offset]);
        return result.rows;
    }

    static async getCurrentConsent(patientAddress) {
        const text = `
            SELECT * FROM consent_history 
            WHERE patient_address = $1 
            AND (end_time IS NULL OR end_time > CURRENT_TIMESTAMP)
            ORDER BY start_time DESC 
            LIMIT 1
        `;
        const result = await query(text, [patientAddress]);
        return result.rows[0];
    }

    static async revokeConsent(patientAddress, revokedBy) {
        // First, end any active consent
        const updateText = `
            UPDATE consent_history 
            SET end_time = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
            WHERE patient_address = $1 
            AND (end_time IS NULL OR end_time > CURRENT_TIMESTAMP)
        `;
        await query(updateText, [patientAddress]);

        // Create a new revocation record
        const insertText = `
            INSERT INTO consent_history 
            (patient_address, granted, consent_scope, consent_purpose, granted_by, updated_at)
            VALUES ($1, FALSE, 'revoked', 'consent_revoked', $2, CURRENT_TIMESTAMP)
            RETURNING *
        `;
        const result = await query(insertText, [patientAddress, revokedBy]);
        return result.rows[0];
    }

    static async getConsentsByGrantedBy(grantedBy, limit = 50, offset = 0) {
        const text = `
            SELECT * FROM consent_history 
            WHERE granted_by = $1 
            ORDER BY start_time DESC 
            LIMIT $2 OFFSET $3
        `;
        const result = await query(text, [grantedBy, limit, offset]);
        return result.rows;
    }

    static async getActiveConsents(limit = 50, offset = 0) {
        const text = `
            SELECT ch.*, up.name, up.email 
            FROM consent_history ch
            JOIN user_profiles up ON ch.patient_address = up.address
            WHERE ch.granted = TRUE 
            AND (ch.end_time IS NULL OR ch.end_time > CURRENT_TIMESTAMP)
            ORDER BY ch.start_time DESC 
            LIMIT $1 OFFSET $2
        `;
        const result = await query(text, [limit, offset]);
        return result.rows;
    }

    static async updateConsentScope(consentId, newScope, newPurpose) {
        const text = `
            UPDATE consent_history 
            SET consent_scope = $2, consent_purpose = $3, updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING *
        `;
        const result = await query(text, [consentId, newScope, newPurpose]);
        return result.rows[0];
    }

    static async getConsentStats() {
        const text = `
            SELECT 
                COUNT(*) as total_consents,
                COUNT(CASE WHEN granted = TRUE THEN 1 END) as granted_consents,
                COUNT(CASE WHEN granted = FALSE THEN 1 END) as revoked_consents,
                COUNT(CASE WHEN granted = TRUE AND (end_time IS NULL OR end_time > CURRENT_TIMESTAMP) THEN 1 END) as active_consents
            FROM consent_history
        `;
        const result = await query(text);
        return result.rows[0];
    }
}

module.exports = Consent;

