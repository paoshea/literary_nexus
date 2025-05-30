// Script to set up platform owner access for philip.a.oshea@gmail.com
import bcrypt from 'bcryptjs';
import pg from 'pg';

const { Pool } = pg;

async function setupPlatformOwner() {
  
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL
  });

  try {
    const email = 'philip.a.oshea@gmail.com';
    const password = 'Dalk3y';
    const hashedPassword = await bcrypt.hash(password, 10);

    // Check if user exists
    const existingUser = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      // Update existing user to platform owner
      const result = await pool.query(`
        UPDATE users 
        SET 
          password = $1,
          platform_role = 'platform_owner',
          is_platform_admin = true,
          first_name = 'Philip',
          last_name = 'O''Shea',
          updated_at = CURRENT_TIMESTAMP
        WHERE email = $2
        RETURNING *
      `, [hashedPassword, email]);
      
      console.log('Updated existing user to platform owner:', result.rows[0]);
    } else {
      // Create new platform owner user
      const result = await pool.query(`
        INSERT INTO users (
          id, email, password, first_name, last_name, 
          platform_role, is_platform_admin, created_at, updated_at
        ) VALUES (
          'platform-owner-1', $1, $2, 'Philip', 'O''Shea',
          'platform_owner', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        ) RETURNING *
      `, [email, hashedPassword]);
      
      console.log('Created new platform owner user:', result.rows[0]);
    }

    console.log('Platform owner setup complete!');
    console.log('You can now login with:');
    console.log('Email: philip.a.oshea@gmail.com');
    console.log('Password: Dalk3y');
    console.log('You will have access to the Platform Admin dashboard.');
    
  } catch (error) {
    console.error('Error setting up platform owner:', error);
  } finally {
    await pool.end();
  }
}

setupPlatformOwner();