// Script to set up test users for Publisher and Reader roles
import bcrypt from 'bcryptjs';
import pg from 'pg';

const { Pool } = pg;

async function setupTestUsers() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL
  });

  try {
    // Test users to create
    const testUsers = [
      {
        id: 'test-publisher-1',
        email: 'publisher@example.com',
        password: 'publisher-password',
        firstName: 'Test',
        lastName: 'Publisher',
        platformRole: 'publisher'
      },
      {
        id: 'test-reader-1', 
        email: 'reader@example.com',
        password: 'reader-password',
        firstName: 'Test',
        lastName: 'Reader',
        platformRole: 'reader'
      }
    ];

    for (const user of testUsers) {
      const hashedPassword = await bcrypt.hash(user.password, 10);

      // Check if user exists
      const existingUser = await pool.query(
        'SELECT * FROM users WHERE email = $1',
        [user.email]
      );

      if (existingUser.rows.length > 0) {
        // Update existing user
        const result = await pool.query(`
          UPDATE users 
          SET 
            password = $1,
            platform_role = $2,
            first_name = $3,
            last_name = $4,
            updated_at = CURRENT_TIMESTAMP
          WHERE email = $5
          RETURNING *
        `, [hashedPassword, user.platformRole, user.firstName, user.lastName, user.email]);
        
        console.log(`Updated existing ${user.platformRole} user:`, result.rows[0]);
      } else {
        // Create new user
        const result = await pool.query(`
          INSERT INTO users (
            id, email, password, first_name, last_name, 
            platform_role, created_at, updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
          ) 
          ON CONFLICT (id) DO UPDATE SET
            password = EXCLUDED.password,
            platform_role = EXCLUDED.platform_role,
            first_name = EXCLUDED.first_name,
            last_name = EXCLUDED.last_name,
            updated_at = CURRENT_TIMESTAMP
          RETURNING *
        `, [user.id, user.email, hashedPassword, user.firstName, user.lastName, user.platformRole]);
        
        console.log(`Created new ${user.platformRole} user:`, result.rows[0]);
      }
    }

    console.log('Test users setup complete!');
    console.log('Available test accounts:');
    console.log('1. Author: test-user@example.com / test-password');
    console.log('2. Publisher: publisher@example.com / publisher-password');
    console.log('3. Reader: reader@example.com / reader-password');
    
  } catch (error) {
    console.error('Error setting up test users:', error);
  } finally {
    await pool.end();
  }
}

setupTestUsers();