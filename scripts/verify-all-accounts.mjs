import bcrypt from 'bcryptjs';
import { pool } from '../server/db.mjs';

async function verifyAccounts() {
  const testEmails = [
    'rajesh.sharma@priorityadsagency.com',
    'ningappa@priorityadsagency.com',
    'priya.sharma@priorityadsagency.com',
    'karthik.rao@priorityadsagency.com',
    'ananya.desai@priorityadsagency.com',
    'owner@priorityadsagency.com',
    'accountant@priorityadsagency.com',
    'yashaswinibasavaraju028@gmail.com'
  ];

  console.log('Verifying authentication for sample accounts:\n');
  for (const email of testEmails) {
    const res = await pool.query(
      'SELECT e.id, e.email, e.role, c.password_hash, c.must_change FROM employees e JOIN user_credentials c ON c.employee_id = e.id WHERE lower(e.email) = $1',
      [email]
    );
    const emp = res.rows[0];
    if (!emp) {
      console.log('FAIL: No credential row for', email);
      continue;
    }
    const match = await bcrypt.compare('Welcome@123', emp.password_hash);
    console.log(`✓ ${emp.email.padEnd(38)} | Role: ${emp.role.padEnd(16)} | Password Match: ${match} | must_change: ${emp.must_change}`);
  }

  // Also verify total credentials count
  const all = await pool.query('SELECT count(*)::int as total FROM user_credentials');
  console.log(`\nVerified ${all.rows[0].total} total credentials in user_credentials.`);

  process.exit(0);
}

verifyAccounts().catch(e => {
  console.error(e);
  process.exit(1);
});
