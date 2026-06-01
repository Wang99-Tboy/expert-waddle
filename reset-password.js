const { Pool } = require('pg');
require('dotenv').config();

async function resetPassword() {
    const pool = new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: 'gis_nightlight',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
    });

    try {
        const bcrypt = require('bcryptjs');
        const hash = bcrypt.hashSync('admin123', 10);

        await pool.query(`
            INSERT INTO users (username, email, password_hash)
            VALUES ('admin', 'admin@example.com', $1)
            ON CONFLICT (username) DO UPDATE
            SET password_hash = $1
        `, [hash]);

        console.log('密码已重置！');
        console.log('用户名: admin');
        console.log('密码: admin123');

        await pool.end();
    } catch (error) {
        console.error('错误:', error.message);
    }
}

resetPassword();
