import { pool } from '../server/db.mjs';

async function check() {
  const emp = await pool.query("SELECT id, email, employee_code, data->>'name' as name, status FROM employees WHERE lower(email) LIKE '%ningappa%'");
  console.log('Employees found:', emp.rows);
  
  if (emp.rows.length > 0) {
    const empId = emp.rows[0].id;
    const creds = await pool.query("SELECT * FROM user_credentials WHERE employee_id = $1", [empId]);
    console.log('Credentials:', creds.rows);

    const fails = await pool.query("SELECT * FROM login_events WHERE employee_id = $1 ORDER BY at DESC LIMIT 10", [empId]);
    console.log('Login events for Ningappa:', fails.rows);
  }

  const allFails = await pool.query("SELECT * FROM login_events ORDER BY at DESC LIMIT 15");
  console.log('Recent 15 login events globally:', allFails.rows);

  const ipFails = await pool.query("SELECT ip, count(*) FROM login_events WHERE at > now() - interval '15 minutes' GROUP BY ip");
  console.log('Recent fails by IP:', ipFails.rows);

  process.exit(0);
}

check().catch(e => { console.error(e); process.exit(1); });
