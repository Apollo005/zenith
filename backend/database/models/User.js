const { query } = require('../database');
const bcrypt = require('bcryptjs');

class User {
    static async create(userData) {
        const { address, name, email, phone, role } = userData;
        const text = `
            INSERT INTO user_profiles (address, name, email, phone, role, updated_at)
            VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
            RETURNING *
        `;
        const values = [address, name, email, phone, role];
        const result = await query(text, values);
        return result.rows[0];
    }

    static async findByAddress(address) {
        const text = 'SELECT * FROM user_profiles WHERE address = $1';
        const result = await query(text, [address]);
        return result.rows[0];
    }

    static async findByEmail(email) {
        const text = 'SELECT * FROM user_profiles WHERE email = $1';
        const result = await query(text, [email]);
        return result.rows[0];
    }

    static async update(address, updateData) {
        const fields = Object.keys(updateData).map((key, index) => `${key} = $${index + 2}`).join(', ');
        const values = [address, ...Object.values(updateData)];
        
        const text = `
            UPDATE user_profiles 
            SET ${fields}, updated_at = CURRENT_TIMESTAMP
            WHERE address = $1
            RETURNING *
        `;
        const result = await query(text, values);
        return result.rows[0];
    }

    static async delete(address) {
        const text = 'DELETE FROM user_profiles WHERE address = $1 RETURNING *';
        const result = await query(text, [address]);
        return result.rows[0];
    }

    static async createAuth(address, password) {
        const saltRounds = 12;
        const salt = await bcrypt.genSalt(saltRounds);
        const passwordHash = await bcrypt.hash(password, salt);
        
        const text = `
            INSERT INTO user_auth (user_address, password_hash, salt, updated_at)
            VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
            ON CONFLICT (user_address) 
            DO UPDATE SET password_hash = $2, salt = $3, updated_at = CURRENT_TIMESTAMP
            RETURNING *
        `;
        const values = [address, passwordHash, salt];
        const result = await query(text, values);
        return result.rows[0];
    }

    static async verifyPassword(address, password) {
        const text = 'SELECT password_hash FROM user_auth WHERE user_address = $1';
        const result = await query(text, [address]);
        
        if (result.rows.length === 0) {
            return false;
        }
        
        const hash = result.rows[0].password_hash;
        return await bcrypt.compare(password, hash);
    }

    static async incrementLoginAttempts(address) {
        const text = `
            UPDATE user_auth 
            SET login_attempts = login_attempts + 1,
                locked_until = CASE 
                    WHEN login_attempts >= 4 THEN CURRENT_TIMESTAMP + INTERVAL '15 minutes'
                    ELSE locked_until
                END
            WHERE user_address = $1
            RETURNING login_attempts, locked_until
        `;
        const result = await query(text, [address]);
        return result.rows[0];
    }

    static async resetLoginAttempts(address) {
        const text = `
            UPDATE user_auth 
            SET login_attempts = 0, locked_until = NULL
            WHERE user_address = $1
        `;
        await query(text, [address]);
    }

    static async isAccountLocked(address) {
        const text = `
            SELECT locked_until 
            FROM user_auth 
            WHERE user_address = $1 AND locked_until > CURRENT_TIMESTAMP
        `;
        const result = await query(text, [address]);
        return result.rows.length > 0;
    }

    static async getAll(limit = 50, offset = 0) {
        const text = `
            SELECT * FROM user_profiles 
            ORDER BY created_at DESC 
            LIMIT $1 OFFSET $2
        `;
        const result = await query(text, [limit, offset]);
        return result.rows;
    }
}

module.exports = User;

