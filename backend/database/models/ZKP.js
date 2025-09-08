const { query } = require('../database');
const crypto = require('crypto');

class ZKP {
    static async createProof(proofData) {
        const { 
            prover_address, 
            verifier_address, 
            proof_type, 
            proof_data, 
            public_inputs, 
            circuit_name, 
            expires_at,
            metadata 
        } = proofData;
        
        // Generate unique proof ID
        const proof_id = crypto.randomUUID();
        
        // Create commitment hash
        const commitment_hash = crypto
            .createHash('sha256')
            .update(JSON.stringify({ proof_data, public_inputs, proof_id }))
            .digest('hex');
        
        const text = `
            INSERT INTO zkp_proofs 
            (proof_id, prover_address, verifier_address, proof_type, proof_data, 
             public_inputs, circuit_name, commitment_hash, expires_at, metadata)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *
        `;
        const values = [
            proof_id, prover_address, verifier_address, proof_type, 
            JSON.stringify(proof_data), JSON.stringify(public_inputs), 
            circuit_name, commitment_hash, expires_at, JSON.stringify(metadata)
        ];
        
        const result = await query(text, values);
        return result.rows[0];
    }

    static async getProofById(proofId) {
        const text = 'SELECT * FROM zkp_proofs WHERE proof_id = $1';
        const result = await query(text, [proofId]);
        
        if (result.rows.length > 0) {
            const proof = result.rows[0];
            proof.proof_data = JSON.parse(proof.proof_data);
            proof.public_inputs = JSON.parse(proof.public_inputs || '{}');
            proof.metadata = JSON.parse(proof.metadata || '{}');
            return proof;
        }
        return null;
    }

    static async getProofsByProver(proverAddress, limit = 50, offset = 0) {
        const text = `
            SELECT * FROM zkp_proofs 
            WHERE prover_address = $1 
            ORDER BY created_at DESC 
            LIMIT $2 OFFSET $3
        `;
        const result = await query(text, [proverAddress, limit, offset]);
        return result.rows.map(proof => ({
            ...proof,
            proof_data: JSON.parse(proof.proof_data),
            public_inputs: JSON.parse(proof.public_inputs || '{}'),
            metadata: JSON.parse(proof.metadata || '{}')
        }));
    }

    static async getProofsByVerifier(verifierAddress, limit = 50, offset = 0) {
        const text = `
            SELECT * FROM zkp_proofs 
            WHERE verifier_address = $1 
            ORDER BY created_at DESC 
            LIMIT $2 OFFSET $3
        `;
        const result = await query(text, [verifierAddress, limit, offset]);
        return result.rows.map(proof => ({
            ...proof,
            proof_data: JSON.parse(proof.proof_data),
            public_inputs: JSON.parse(proof.public_inputs || '{}'),
            metadata: JSON.parse(proof.metadata || '{}')
        }));
    }

    static async updateProofStatus(proofId, status, verifiedAt = null) {
        const text = `
            UPDATE zkp_proofs 
            SET status = $2, verified_at = $3
            WHERE proof_id = $1
            RETURNING *
        `;
        const values = [proofId, status, verifiedAt || (status === 'verified' ? new Date() : null)];
        const result = await query(text, values);
        
        if (result.rows.length > 0) {
            const proof = result.rows[0];
            proof.proof_data = JSON.parse(proof.proof_data);
            proof.public_inputs = JSON.parse(proof.public_inputs || '{}');
            proof.metadata = JSON.parse(proof.metadata || '{}');
            return proof;
        }
        return null;
    }

    static async logVerification(verificationData) {
        const { 
            proof_id, 
            verifier_address, 
            verification_result, 
            error_message, 
            gas_used, 
            transaction_hash, 
            verification_method 
        } = verificationData;
        
        const text = `
            INSERT INTO zkp_verification_logs 
            (proof_id, verifier_address, verification_result, error_message, 
             gas_used, transaction_hash, verification_method)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `;
        const values = [
            proof_id, verifier_address, verification_result, error_message, 
            gas_used, transaction_hash, verification_method
        ];
        
        const result = await query(text, values);
        return result.rows[0];
    }

    static async getVerificationHistory(proofId) {
        const text = `
            SELECT zvl.*, up.name as verifier_name 
            FROM zkp_verification_logs zvl
            LEFT JOIN user_profiles up ON zvl.verifier_address = up.address
            WHERE zvl.proof_id = $1 
            ORDER BY zvl.verification_time DESC
        `;
        const result = await query(text, [proofId]);
        return result.rows;
    }

    static async getProofsByType(proofType, limit = 50, offset = 0) {
        const text = `
            SELECT * FROM zkp_proofs 
            WHERE proof_type = $1 
            ORDER BY created_at DESC 
            LIMIT $2 OFFSET $3
        `;
        const result = await query(text, [proofType, limit, offset]);
        return result.rows.map(proof => ({
            ...proof,
            proof_data: JSON.parse(proof.proof_data),
            public_inputs: JSON.parse(proof.public_inputs || '{}'),
            metadata: JSON.parse(proof.metadata || '{}')
        }));
    }

    static async getExpiredProofs() {
        const text = `
            SELECT * FROM zkp_proofs 
            WHERE expires_at < CURRENT_TIMESTAMP 
            AND status != 'expired'
            ORDER BY expires_at ASC
        `;
        const result = await query(text);
        return result.rows.map(proof => ({
            ...proof,
            proof_data: JSON.parse(proof.proof_data),
            public_inputs: JSON.parse(proof.public_inputs || '{}'),
            metadata: JSON.parse(proof.metadata || '{}')
        }));
    }

    static async markExpiredProofs() {
        const text = `
            UPDATE zkp_proofs 
            SET status = 'expired'
            WHERE expires_at < CURRENT_TIMESTAMP 
            AND status NOT IN ('expired', 'verified')
            RETURNING COUNT(*)
        `;
        const result = await query(text);
        return result.rowCount;
    }

    static async deleteProof(proofId) {
        const text = 'DELETE FROM zkp_proofs WHERE proof_id = $1 RETURNING *';
        const result = await query(text, [proofId]);
        return result.rows[0];
    }

    static async getZKPStats() {
        const text = `
            SELECT 
                COUNT(*) as total_proofs,
                COUNT(CASE WHEN status = 'verified' THEN 1 END) as verified_proofs,
                COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_proofs,
                COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_proofs,
                COUNT(CASE WHEN status = 'expired' THEN 1 END) as expired_proofs,
                proof_type,
                COUNT(*) as type_count
            FROM zkp_proofs 
            GROUP BY proof_type
            ORDER BY type_count DESC
        `;
        const result = await query(text);
        return result.rows;
    }
}

module.exports = ZKP;

