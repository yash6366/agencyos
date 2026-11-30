import bcrypt from 'bcryptjs';
import { pool } from '../server/db.mjs';

async function fixAllAccounts() {
  console.log('--- Connecting to database for master account sync ---');
  const client = await pool.connect();
  
  try {
    const targetPassword = 'Welcome@123';
    console.log('Generating bcrypt hash for Welcome@123...');
    const hash = await bcrypt.hash(targetPassword, 10);

    const employees = (await client.query('SELECT id, email FROM employees')).rows;
    console.log(`Found ${employees.length} employees to update.`);

    await client.query('BEGIN');

    for (const emp of employees) {
      await client.query(
        `INSERT INTO user_credentials (employee_id, password_hash, must_change, updated_at, updated_by, version)
         VALUES ($1, $2, false, now(), 'master-fix', 1)
         ON CONFLICT (employee_id) DO UPDATE SET
           password_hash = EXCLUDED.password_hash,
           must_change = false,
           updated_at = now(),
           updated_by = 'master-fix'`,
        [emp.id, hash]
      );
    }

    // Clear failed login events & rate limits
    await client.query('DELETE FROM login_events WHERE ok = false');
    try {
      await client.query('DELETE FROM public.rate_limit_events');
    } catch {}

    await client.query('COMMIT');
    console.log(`Successfully updated credentials for all ${employees.length} employees.`);

    const count = (await client.query('SELECT count(*)::int n FROM user_credentials')).rows[0].n;
    console.log(`Total user_credentials rows now: ${count}`);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    process.exit(0);
  }
}

fixAllAccounts().catch(e => {
  console.error('Account fix error:', e);
  process.exit(1);
});
