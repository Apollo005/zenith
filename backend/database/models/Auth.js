const { query } = require('../database');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

class Auth {
    static async createSession(userData) {
        const { user_address, ip_address, user_agent } = userData;
        
        // Generate tokens
        const sessionToken = crypto.randomBytes(32).toString('hex');
        const refreshToken = crypto.randomBytes(32).toString('hex');
        
        // Session expires in 24 hours
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
        
        const text = `
            INSERT INTO user_sessions 
            (user_address, session_token, refresh_token, expires_at, ip_address, user_agent)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;
        const values = [user_address, sessionToken, refreshToken, expiresAt, ip_address, user_agent];
        const result = await query(text, values);
        
        return {
            session: result.rows[0],
            sessionToken,
            refreshToken
        };
    }

    static async getSession(sessionToken) {
        const text = `
            SELECT us.*, up.name, up.email, up.role 
            FROM user_sessions us
            JOIN user_profiles up ON us.user_address = up.address
            WHERE us.session_token = $1 
            AND us.expires_at > CURRENT_TIMESTAMP 
            AND us.is_active = true
        `;
        const result = await query(text, [sessionToken]);
        return result.rows[0];
    }

    static async updateSessionAccess(sessionToken) {
        const text = `
            UPDATE user_sessions 
            SET last_accessed = CURRENT_TIMESTAMP
            WHERE session_token = $1
        `;
        await query(text, [sessionToken]);
    }

    static async invalidateSession(sessionToken) {
        const text = `
            UPDATE user_sessions 
            SET is_active = false
            WHERE session_token = $1
            RETURNING *
        `;
        const result = await query(text, [sessionToken]);
        return result.rows[0];
    }

    static async invalidateAllUserSessions(userAddress) {
        const text = `
            UPDATE user_sessions 
            SET is_active = false
            WHERE user_address = $1
            RETURNING COUNT(*)
        `;
        const result = await query(text, [userAddress]);
        return result.rowCount;
    }

    static async refreshSession(refreshToken) {
        // Find session by refresh token
        const findText = `
            SELECT * FROM user_sessions 
            WHERE refresh_token = $1 
            AND expires_at > CURRENT_TIMESTAMP 
            AND is_active = true
        `;
        const findResult = await query(findText, [refreshToken]);
        
        if (findResult.rows.length === 0) {
            return null;
        }
        
        const session = findResult.rows[0];
        
        // Generate new tokens
        const newSessionToken = crypto.randomBytes(32).toString('hex');
        const newRefreshToken = crypto.randomBytes(32).toString('hex');
        const newExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
        
        // Update session
        const updateText = `
            UPDATE user_sessions 
            SET session_token = $2, refresh_token = $3, expires_at = $4, last_accessed = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING *
        `;
        const updateResult = await query(updateText, [session.id, newSessionToken, newRefreshToken, newExpiresAt]);
        
        return {
            session: updateResult.rows[0],
            sessionToken: newSessionToken,
            refreshToken: newRefreshToken
        };
    }

    static async generateJWT(userAddress, expiresIn = '24h') {
        const payload = {
            address: userAddress,
            type: 'access_token',
            iat: Math.floor(Date.now() / 1000)
        };
        
        const secret = process.env.JWT_SECRET || 'your-secret-key';
        return jwt.sign(payload, secret, { expiresIn });
    }

    static async verifyJWT(token) {
        try {
            const secret = process.env.JWT_SECRET || 'your-secret-key';
            const decoded = jwt.verify(token, secret);
            return decoded;
        } catch (error) {
            return null;
        }
    }

    static async createAPIToken(tokenData) {
        const { user_address, token_name, permissions, rate_limit, expires_at } = tokenData;
        
        // Generate API token
        const apiToken = crypto.randomBytes(32).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(apiToken).digest('hex');
        
        const text = `
            INSERT INTO api_tokens 
            (token_hash, user_address, token_name, permissions, rate_limit, expires_at)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, token_name, permissions, rate_limit, expires_at, created_at
        `;
        const values = [
            tokenHash, user_address, token_name, 
            JSON.stringify(permissions), rate_limit, expires_at
        ];
        const result = await query(text, values);
        
        return {
            token: apiToken,
            tokenInfo: result.rows[0]
        };
    }

    static async verifyAPIToken(token) {
        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
        
        const text = `
            SELECT at.*, up.name, up.email, up.role 
            FROM api_tokens at
            JOIN user_profiles up ON at.user_address = up.address
            WHERE at.token_hash = $1 
            AND at.is_active = true
            AND (at.expires_at IS NULL OR at.expires_at > CURRENT_TIMESTAMP)
        `;
        const result = await query(text, [tokenHash]);
        
        if (result.rows.length > 0) {
            const tokenInfo = result.rows[0];
            tokenInfo.permissions = JSON.parse(tokenInfo.permissions || '[]');
            
            // Update usage count and last used
            await query(
                'UPDATE api_tokens SET usage_count = usage_count + 1, last_used = CURRENT_TIMESTAMP WHERE id = $1',
                [tokenInfo.id]
            );
            
            return tokenInfo;
        }
        return null;
    }

    static async getUserSessions(userAddress, limit = 10) {
        const text = `
            SELECT id, session_token, expires_at, last_accessed, ip_address, 
                   user_agent, is_active, created_at
            FROM user_sessions 
            WHERE user_address = $1 
            ORDER BY last_accessed DESC 
            LIMIT $2
        `;
        const result = await query(text, [userAddress, limit]);
        return result.rows;
    }

    static async getUserAPITokens(userAddress) {
        const text = `
            SELECT id, token_name, permissions, rate_limit, usage_count, 
                   last_used, expires_at, is_active, created_at
            FROM api_tokens 
            WHERE user_address = $1 
            ORDER BY created_at DESC
        `;
        const result = await query(text, [userAddress]);
        return result.rows.map(token => ({
            ...token,
            permissions: JSON.parse(token.permissions || '[]')
        }));
    }

    static async revokeAPIToken(tokenId, userAddress) {
        const text = `
            UPDATE api_tokens 
            SET is_active = false
            WHERE id = $1 AND user_address = $2
            RETURNING *
        `;
        const result = await query(text, [tokenId, userAddress]);
        return result.rows[0];
    }

    static async cleanupExpiredSessions() {
        const text = `
            DELETE FROM user_sessions 
            WHERE expires_at < CURRENT_TIMESTAMP
            RETURNING COUNT(*)
        `;
        const result = await query(text);
        return result.rowCount;
    }
}

module.exports = Auth;

