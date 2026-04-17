import { sql } from '@vercel/postgres';

export async function query(text: string, params?: any[]) {
  try {
    const result = await sql.query(text, params);
    return result;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to execute query.');
  }
}

// 初始化表
export async function initTable() {
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS hscodes (
        id SERIAL PRIMARY KEY,
        serial_number INTEGER NOT NULL,
        hs_code VARCHAR(20) NOT NULL,
        english_name VARCHAR(255) NOT NULL,
        chinese_notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Table hscodes created or already exists');
  } catch (error) {
    console.error('Error creating table:', error);
    throw error;
  }
}

// 获取所有记录
export async function getAllHSCodes(limit = 100, offset = 0) {
  const result = await query(
    'SELECT * FROM hscodes ORDER BY serial_number LIMIT $1 OFFSET $2',
    [limit, offset]
  );
  return result.rows;
}

// 获取单个记录
export async function getHSCodeById(id: number) {
  const result = await query('SELECT * FROM hscodes WHERE id = $1', [id]);
  return result.rows[0];
}

// 创建记录
export async function createHSCode(
  serial_number: number,
  hs_code: string,
  english_name: string,
  chinese_notes: string
) {
  const result = await query(
    `INSERT INTO hscodes (serial_number, hs_code, english_name, chinese_notes)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [serial_number, hs_code, english_name, chinese_notes]
  );
  return result.rows[0];
}

// 更新记录
export async function updateHSCode(
  id: number,
  serial_number: number,
  hs_code: string,
  english_name: string,
  chinese_notes: string
) {
  const result = await query(
    `UPDATE hscodes
     SET serial_number = $1, hs_code = $2, english_name = $3,
         chinese_notes = $4, updated_at = CURRENT_TIMESTAMP
     WHERE id = $5 RETURNING *`,
    [serial_number, hs_code, english_name, chinese_notes, id]
  );
  return result.rows[0];
}

// 删除记录
export async function deleteHSCode(id: number) {
  await query('DELETE FROM hscodes WHERE id = $1', [id]);
}

// 获取记录总数
export async function getHSCodesCount() {
  const result = await query('SELECT COUNT(*) as count FROM hscodes');
  return parseInt(result.rows[0].count, 10);
}

// 清空表（用于导入）
export async function clearHSCodes() {
  await query('TRUNCATE TABLE hscodes RESTART IDENTITY');
}