const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initializeDatabase() {
    const pool = new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: 'postgres',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
    });

    try {
        console.log('正在连接数据库...');

        const checkDb = await pool.query(
            "SELECT 1 FROM pg_database WHERE datname = 'gis_nightlight'"
        );

        if (checkDb.rows.length === 0) {
            console.log('创建数据库 gis_nightlight...');
            await pool.query('CREATE DATABASE gis_nightlight');
            console.log('数据库创建成功');
        } else {
            console.log('数据库 gis_nightlight 已存在');
        }

        await pool.end();

        const appPool = new Pool({
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 5432,
            database: 'gis_nightlight',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
        });

        console.log('正在执行初始化脚本...');

        await appPool.query('DROP TABLE IF EXISTS analysis_records CASCADE');
        await appPool.query('DROP TABLE IF EXISTS night_light_data CASCADE');
        await appPool.query('DROP TABLE IF EXISTS users CASCADE');
        await appPool.query('DROP EXTENSION IF EXISTS postgis');

        const initSql = fs.readFileSync(
            path.join(__dirname, '../../database/init.sql'),
            'utf8'
        );

        await appPool.query(initSql);

        console.log('数据库初始化成功!');
        console.log('');
        console.log('========================================');
        console.log('  夜间灯光GIS平台数据库初始化完成!');
        console.log('========================================');
        console.log('');
        console.log('测试账号:');
        console.log('  用户名: admin');
        console.log('  密码:   admin123');
        console.log('');

        await appPool.end();

    } catch (error) {
        console.error('数据库初始化失败:', error);
        process.exit(1);
    }
}

initializeDatabase();
