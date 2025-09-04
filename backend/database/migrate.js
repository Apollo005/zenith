const fs = require('fs');
const path = require('path');
const { query } = require('./database');

async function runMigrations() {
    try {
        console.log('Starting database migrations...');
        
        // Create migrations table if it doesn't exist
        await query(`
            CREATE TABLE IF NOT EXISTS migrations (
                id SERIAL PRIMARY KEY,
                filename VARCHAR(255) UNIQUE NOT NULL,
                executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Get list of migration files
        const migrationsDir = path.join(__dirname, 'migrations');
        const migrationFiles = fs.readdirSync(migrationsDir)
            .filter(file => file.endsWith('.sql'))
            .sort();
        
        for (const file of migrationFiles) {
            // Check if migration has already been run
            const existingMigration = await query(
                'SELECT * FROM migrations WHERE filename = $1',
                [file]
            );
            
            if (existingMigration.rows.length > 0) {
                console.log(`Migration ${file} already executed, skipping...`);
                continue;
            }
            
            console.log(`Running migration: ${file}`);
            
            // Read and execute migration file
            const migrationPath = path.join(migrationsDir, file);
            const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
            
            try {
                await query(migrationSQL);
                
                // Record that migration was executed
                await query(
                    'INSERT INTO migrations (filename) VALUES ($1)',
                    [file]
                );
                
                console.log(`✅ Migration ${file} completed successfully`);
            } catch (error) {
                console.error(`❌ Migration ${file} failed:`, error.message);
                throw error;
            }
        }
        
        console.log('🎉 All migrations completed successfully!');
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

// Run migrations if this file is executed directly
if (require.main === module) {
    runMigrations()
        .then(() => process.exit(0))
        .catch(error => {
            console.error('Migration error:', error);
            process.exit(1);
        });
}

module.exports = { runMigrations };
