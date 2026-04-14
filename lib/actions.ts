'use server'

import { pool } from '@/lib/db'
import * as bcrypt from 'bcryptjs'

export async function executeAuthAction(action: string, params: any) {
  try {
    if (action === 'signInWithPassword') {
      const { email, password } = params;
      const res = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      const user = res.rows[0];
      if (!user) return { error: { message: 'Invalid credentials' } };
      
      const pwdMatch = await bcrypt.compare(password, user.password_hash);
      if (!pwdMatch) return { error: { message: 'Invalid credentials' } };
      
      return { data: { user } };
    } else if (action === 'signUp') {
      const { email, password } = params;
      const hash = await bcrypt.hash(password, 10);
      const id = Math.random().toString(36).substr(2, 9);
      
      const res = await pool.query(
        'INSERT INTO users (id, email, password_hash, role, full_name) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [id, email, hash, 'student', email.split('@')[0]]
      );
      return { data: { user: res.rows[0] }, error: null };
    }
  } catch (error: any) {
    return { error: { message: error.message } };
  }
  return { error: { message: 'Unknown auth action' } };
}

export async function executeQuery(payload: any) {
  const { table, action, filters, data, isSingle, isCount, orderConfig, limitCount, selectParams } = payload;
  
  try {
    if (action === 'select') {
      let query = `SELECT * FROM ${table}`;
      
      // Handle the specialized postgrest join string
      if (table === 'book_requests' && selectParams && selectParams.includes('books:book_id')) {
        query = `
          SELECT r.*, 
            row_to_json(b) as books, 
            row_to_json(u) as users 
          FROM book_requests r
          LEFT JOIN books b ON r.book_id = b.id
          LEFT JOIN users u ON r.student_id = u.id
        `;
      } else if (isCount) {
        query = `SELECT COUNT(*) FROM ${table}`;
      }

      let values: any[] = [];
      if (filters && filters.length > 0) {
        const conditions = filters.map((f: any, i: number) => {
          values.push(f.value);
          return `${f.key} = $${i + 1}`;
        }).join(' AND ');
        query += ` WHERE ${conditions}`;
      }

      if (orderConfig) {
        query += ` ORDER BY ${orderConfig.key} ${orderConfig.ascending ? 'ASC' : 'DESC'}`;
      }

      if (limitCount !== null && limitCount !== undefined) {
        query += ` LIMIT ${limitCount}`;
      }

      const res = await pool.query(query, values);
      
      if (isCount) {
        return { count: parseInt(res.rows[0].count), data: null, error: null };
      }
      
      if (isSingle) {
        return { data: res.rows[0] || null, error: null };
      }
      
      return { data: res.rows, error: null };

    } else if (action === 'insert') {
      const arr = Array.isArray(data) ? data : [data];
      let results: any[] = [];
      
      for (const item of arr) {
        // Simple random id generation if not provided
        if (!item.id && table !== 'book_inventory') {
          item.id = Math.random().toString(36).substr(2, 9);
        }
        
        const keys = Object.keys(item);
        const values = Object.values(item);
        const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
        
        const conflictClause = table === 'users' ? `ON CONFLICT (id) DO UPDATE SET ${keys.map(k => `${k} = EXCLUDED.${k}`).join(', ')}` : '';
        const query = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders}) ${conflictClause} RETURNING *`;
        const res = await pool.query(query, values);
        results.push(res.rows[0]);
      }
      
      return { data: results, error: null };

    } else if (action === 'update') {
      const updates = Object.keys(data).map((key, i) => `${key} = $${i + 1}`).join(', ');
      let values = Object.values(data);
      let query = `UPDATE ${table} SET ${updates}`;
      
      if (filters && filters.length > 0) {
        const offset = values.length;
        const conditions = filters.map((f: any, i: number) => {
          values.push(f.value);
          return `${f.key} = $${offset + i + 1}`;
        }).join(' AND ');
        query += ` WHERE ${conditions}`;
      }
      query += ` RETURNING *`;
      
      const res = await pool.query(query, values);
      return { data: res.rows, error: null };
      
    } else if (action === 'delete') {
      let query = `DELETE FROM ${table}`;
      let values: any[] = [];
      if (filters && filters.length > 0) {
        const conditions = filters.map((f: any, i: number) => {
          values.push(f.value);
          return `${f.key} = $${i + 1}`;
        }).join(' AND ');
        query += ` WHERE ${conditions}`;
      }
      query += ` RETURNING *`;
      const res = await pool.query(query, values);
      return { data: res.rows, error: null };
    }
  } catch (error: any) {
    console.error('Database execution error:', error);
    return { data: null, error: { message: error.message } };
  }
}
