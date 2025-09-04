# Zenith Patient Consent API - Database Integration Guide

## 🎉 Integration Complete!

Your Zenith Patient Consent API has been successfully integrated with PostgreSQL database, complete with user authentication, ZKP (Zero-Knowledge Proof) support, and comprehensive data tracking.

## 📋 What's Been Added

### 1. **Database Tables Created**
✅ **user_profiles** - Store user information and roles  
✅ **data_usage_logs** - Track all data access activities  
✅ **consent_history** - Complete consent audit trail  
✅ **user_sessions** - Dashboard authentication sessions  
✅ **user_auth** - Password-based authentication  
✅ **zkp_proofs** - Zero-knowledge proof storage  
✅ **zkp_verification_logs** - ZKP verification history  
✅ **api_tokens** - Secure API access tokens  
✅ **audit_logs** - System-wide audit trail  

### 2. **New Dependencies Added**
- `pg` - PostgreSQL client
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT token management
- `cors` - Cross-origin resource sharing

### 3. **Enhanced API Features**
- 🔐 **User Authentication** (registration, login, sessions)
- 📊 **Database Integration** with all existing endpoints
- 🔍 **Zero-Knowledge Proof** support
- 📈 **Dashboard Analytics** endpoints
- 🛡️ **Comprehensive Audit Logging**
- 🔑 **API Token Management**

## 🚀 Getting Started

### 1. Environment Configuration
Create a `.env` file in your backend directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=zenith
DB_USER=postgres
DB_PASSWORD=your_password

# Blockchain Configuration
RPC_URL=http://localhost:8545

# Security Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# External APIs
FHIR_API_KEY=your-fhir-api-key
```

### 2. Start Your Services

1. **Start PostgreSQL** (ensure your `zenith` database exists)
2. **Start Hardhat Node**:
   ```bash
   npx hardhat node
   ```
3. **Deploy Contract**:
   ```bash
   npx hardhat run scripts/deploy-patient-consent.js --network localhost
   ```
4. **Start API Server**:
   ```bash
   node server.js
   ```

## 🔗 API Endpoints

### Authentication Endpoints

#### Register User
```bash
POST /auth/register
Content-Type: application/json

{
  "address": "0x1234567890123456789012345678901234567890",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "555-0123",
  "role": "patient",
  "password": "securePassword123"
}
```

#### Login User
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

#### Refresh Session
```bash
POST /auth/refresh
Content-Type: application/json

{
  "refresh_token": "your_refresh_token"
}
```

### Enhanced Consent Endpoints (Now with Database Integration)

#### Check Consent (Enhanced)
```bash
GET /check-consent/0x70997970c51812dc3a010c7d01b50e0d17dc79c8
Authorization: Bearer your_session_token
```

Response now includes database history:
```json
{
  "patient": "0x70997970c51812dc3a010c7d01b50e0d17dc79c8",
  "consent": true,
  "contractAddress": "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  "database_consent": {...},
  "recent_history": [...]
}
```

#### Grant Consent (Enhanced)
```bash
POST /grant-consent/0x70997970c51812dc3a010c7d01b50e0d17dc79c8
Authorization: Bearer your_session_token
Content-Type: application/json

{
  "consent_scope": "clinical_use",
  "consent_purpose": "medical_treatment",
  "end_time": "2024-12-31T23:59:59Z"
}
```

### Zero-Knowledge Proof Endpoints

#### Create ZKP Proof
```bash
POST /zkp/create-proof
Authorization: Bearer your_session_token
Content-Type: application/json

{
  "verifier_address": "0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc",
  "proof_type": "consent_verification",
  "proof_data": {
    "merkle_root": "0x...",
    "nullifier": "0x...",
    "proof": ["0x...", "0x..."]
  },
  "public_inputs": {
    "patient_hash": "0x..."
  },
  "circuit_name": "consent_circuit_v1",
  "expires_at": "2024-12-31T23:59:59Z",
  "metadata": {
    "description": "Proof of consent for medical procedure"
  }
}
```

#### Verify ZKP Proof
```bash
POST /zkp/verify/proof_id_here
Authorization: Bearer your_session_token
Content-Type: application/json

{
  "verification_result": true,
  "verification_method": "off-chain"
}
```

### Dashboard & Analytics

#### Dashboard Summary
```bash
GET /dashboard/summary
Authorization: Bearer your_session_token
```

#### Usage Analytics
```bash
GET /usage-logs/0x70997970c51812dc3a010c7d01b50e0d17dc79c8?limit=20
Authorization: Bearer your_session_token
```

#### Consent History
```bash
GET /consent-history/0x70997970c51812dc3a010c7d01b50e0d17dc79c8
Authorization: Bearer your_session_token
```

## 🛡️ Security Features

### 1. **Authentication Layers**
- Session-based authentication for dashboard users
- JWT tokens for API access
- API tokens for external integrations
- Password hashing with bcrypt

### 2. **Access Control**
- Role-based permissions (patient, provider, researcher, admin)
- Resource-level access control
- Account lockout protection

### 3. **Audit Trail**
- All actions logged with user, timestamp, and details
- Data access tracking
- Consent change history
- ZKP verification logs

## 🔄 Migration System

The database uses an automatic migration system. New tables and schema changes are applied automatically when the server starts.

### Manual Migration
```bash
node database/migrate.js
```

## 📊 Database Models

### User Management
- **User.js** - User profiles and authentication
- **Auth.js** - Session and token management

### Consent & Data
- **Consent.js** - Consent history and management
- **DataUsage.js** - Data access logging

### Zero-Knowledge Proofs
- **ZKP.js** - Proof creation and verification

## 🧪 Testing Your Integration

### 1. **Test User Registration**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "address": "0x1234567890123456789012345678901234567890",
    "name": "Test User",
    "email": "test@example.com",
    "role": "patient",
    "password": "testPassword123"
  }'
```

### 2. **Test Login**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testPassword123"
  }'
```

### 3. **Test Enhanced Consent Check** (use token from login)
```bash
curl -H "Authorization: Bearer YOUR_SESSION_TOKEN" \
  http://localhost:3000/check-consent/0x1234567890123456789012345678901234567890
```

## 🎯 Next Steps for Dashboard Development

1. **Frontend Integration**
   - Use the authentication endpoints for user login
   - Implement dashboard using the `/dashboard/summary` endpoint
   - Create forms for consent management
   - Add ZKP proof creation interface

2. **Advanced Features**
   - Implement 2FA using the `two_fa_secret` field
   - Add email notifications for consent changes
   - Create API rate limiting using the `api_tokens` table
   - Implement advanced analytics and reporting

3. **Production Considerations**
   - Change `JWT_SECRET` to a strong, random value
   - Enable SSL/TLS for database connections
   - Implement proper logging and monitoring
   - Add backup strategies for the database

## 🔍 Database Schema

All tables are documented in the migration files:
- `/database/migrations/001_create_base_tables.sql`
- `/database/migrations/002_create_auth_and_zkp_tables.sql`

## 💡 Tips

1. **Use proper Ethereum addresses** (42 characters, starting with 0x)
2. **All database operations are logged** for audit purposes
3. **Sessions expire after 24 hours** by default
4. **ZKP proofs can have expiration dates** for security
5. **API tokens have usage tracking** and rate limiting

## 🆘 Troubleshooting

### Database Connection Issues
1. Ensure PostgreSQL is running
2. Check database credentials in `.env`
3. Verify the `zenith` database exists

### Authentication Issues
1. Ensure `JWT_SECRET` is set in `.env`
2. Check session token expiration
3. Verify user exists in `user_profiles` table

### Contract Issues
1. Ensure Hardhat node is running on port 8545
2. Deploy contract using the deployment script
3. Check `deployment-info.json` exists

---

🎉 **Your Zenith Patient Consent API is now fully integrated with PostgreSQL and ready for dashboard development!**
