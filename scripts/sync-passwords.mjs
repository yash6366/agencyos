import bcrypt from 'bcryptjs';
import { pool } from '../server/db.mjs';

async function syncPasswords() {
  const newHash = await bcrypt.hash('Welcome@123', 10);

  // Set Welcome@123 for Rajesh Sharma (emp-1)
  const rajesh = await pool.query(
    "UPDATE user_credentials SET password_hash = $1, must_change = false, updated_at = now() WHERE employee_id = 'emp-1' RETURNING *",
    [newHash]
  );
  console.log('Rajesh updated:', rajesh.rows);

  // Set Welcome@123 for Ningappa B. (emp-7)
  const ningappa = await pool.query(
    "UPDATE user_credentials SET password_hash = $1, must_change = false, updated_at = now() WHERE employee_id = 'emp-7' RETURNING *",
    [newHash]
  );
  console.log('Ningappa updated:', ningappa.rows);

  // Clear failed events for both accounts and IPs
  await pool.query(
    "DELETE FROM login_events WHERE employee_id IN ('emp-1', 'emp-7') OR ip IN ('::ffff:127.0.0.1', '127.0.0.1', '152.57.45.156')"
  );
  console.log('Cleared login_events');

  // Clear rate limit events
  try {
    await pool.query('DELETE FROM public.rate_limit_events');
    console.log('Cleared rate_limit_events');
  } catch (e) {
    console.log('rate_limit_events:', e.message);
  }

  process.exit(0);
}

syncPasswords().catch(e => {
  console.error(e);
  process.exit(1);
});
