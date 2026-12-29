import { pool } from '../config/db.js';

export async function createTicketCode(connection = pool) {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const prefix = `PGD-${date}-`;
  const [rows] = await connection.query('SELECT ticket_code FROM complaints WHERE ticket_code LIKE ? ORDER BY id DESC LIMIT 1 FOR UPDATE', [`${prefix}%`]);
  const last = rows[0]?.ticket_code ? Number(rows[0].ticket_code.slice(-4)) : 0;
  return `${prefix}${String(last + 1).padStart(4, '0')}`;
}
