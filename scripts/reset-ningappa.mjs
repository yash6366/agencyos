import { pool } from '../server/db.mjs';
import bcrypt from 'bcryptjs';

async function resetNingappa() {
  const newHash = await bcrypt.hash('Welcome@123', 10);
  
  // 1. Update ningappa's password to Welcome@123
  const res = await pool.query(
    'UPDATE user_credentials SET password_hash = $1, must_change = false, updated_at = now() WHERE employee_id = $2 RETURNING *',
    [newHash, 'emp-7']
  );
  console.log('Updated user_credentials:', res.rows);

  // 2. Clear all failed login_events for emp-7 and for localhost & user IP
  const delEvents = await pool.query(
    "DELETE FROM login_events WHERE employee_id = 'emp-7' OR ip IN ('::ffff:127.0.0.1', '127.0.0.1', '152.57.45.156')"
  );
  console.log('Deleted failed login_events:', delEvents.rowCount);

  // 3. Clear rate limiter entries in memory/database
  try {
    const delRl = await pool.query("DELETE FROM rate_limit_entries WHERE key LIKE '%auth_login%' OR key LIKE '%127.0.0.1%'");
    console.log('Deleted rate_limit_entries:', delRl.rowCount);
  } catch (e) {
    console.log('rate_limit_entries:', e.message);
  }

  // 4. Verify user record
  const emp = await pool.query("SELECT id, email, employee_code, status FROM employees WHERE id = 'emp-7'");
  console.log('Ningappa employee row:', emp.rows);

  process.exit(0);
}

resetNingappa().catch(e => {
  console.error(e);
  process.exit(1);
});
