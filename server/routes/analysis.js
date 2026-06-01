const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: '未授权访问' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'gis_nightlight_secret_key_2024');
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Token无效或已过期' });
    }
};

router.post('/query', async (req, res) => {
    try {
        const { lat, lng, radius } = req.body;

        let query, params;
        if (radius) {
            query = `
                SELECT *
                FROM night_light_data
                WHERE year = 2023
                  AND ST_DWithin(
                      geom::geography,
                      ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
                      $3 * 1000
                  )
                ORDER BY ST_Distance(
                    geom::geography,
                    ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
                )`;
            params = [lng, lat, radius];
        } else {
            query = `
                SELECT *,
                       ST_Distance(
                           geom::geography,
                           ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
                       ) / 1000 as distance_km
                FROM night_light_data
                WHERE year = 2023
                ORDER BY distance_km
                LIMIT 10`;
            params = [lng, lat];
        }

        const result = await pool.query(query, params);
        res.json({ results: result.rows });
    } catch (error) {
        console.error('区域查询错误:', error);
        res.status(500).json({ error: '查询失败' });
    }
});

router.post('/buffer', async (req, res) => {
    try {
        const { lng, lat, radius } = req.body;

        const result = await pool.query(
            `SELECT
                COUNT(*) as region_count,
                AVG(n.light_intensity) as avg_intensity,
                SUM(n.area_km2) as total_area,
                SUM(n.population) as total_population
             FROM night_light_data n
             WHERE n.year = 2023
               AND ST_DWithin(
                   n.geom::geography,
                   ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
                   $3 * 1000
               )`,
            [lng, lat, radius]
        );

        res.json({
            analysis: 'buffer',
            parameters: { lng, lat, radius },
            result: result.rows[0]
        });
    } catch (error) {
        console.error('缓冲区分析错误:', error);
        res.status(500).json({ error: '分析失败' });
    }
});

router.post('/statistics', async (req, res) => {
    try {
        const { regionCode, year } = req.body;

        let query, params;
        if (regionCode) {
            query = `
                SELECT *,
                       CASE
                           WHEN light_intensity >= 80 THEN '高亮度区'
                           WHEN light_intensity >= 60 THEN '中高亮度'
                           WHEN light_intensity >= 40 THEN '中亮度'
                           WHEN light_intensity >= 20 THEN '低亮度'
                           ELSE '极低亮度'
                       END as brightness_level
                FROM night_light_data
                WHERE region_code = $1 AND year = $2`;
            params = [regionCode, year || 2023];
        } else {
            query = `
                SELECT *,
                       CASE
                           WHEN light_intensity >= 80 THEN '高亮度区'
                           WHEN light_intensity >= 60 THEN '中高亮度'
                           WHEN light_intensity >= 40 THEN '中亮度'
                           WHEN light_intensity >= 20 THEN '低亮度'
                           ELSE '极低亮度'
                       END as brightness_level
                FROM night_light_data
                WHERE year = $1
                ORDER BY light_intensity DESC`;
            params = [year || 2023];
        }

        const result = await pool.query(query, params);

        const stats = {
            count: result.rows.length,
            avg_intensity: 0,
            max_intensity: 0,
            min_intensity: 100,
            total_area: 0,
            total_population: 0,
            total_gdp: 0
        };

        result.rows.forEach(row => {
            stats.avg_intensity += row.light_intensity;
            stats.max_intensity = Math.max(stats.max_intensity, row.light_intensity);
            stats.min_intensity = Math.min(stats.min_intensity, row.light_intensity);
            stats.total_area += row.area_km2 || 0;
            stats.total_population += row.population || 0;
            stats.total_gdp += row.gdp || 0;
        });

        if (result.rows.length > 0) {
            stats.avg_intensity /= result.rows.length;
        }

        res.json({
            analysis: 'statistics',
            regions: result.rows,
            summary: stats
        });
    } catch (error) {
        console.error('统计分析错误:', error);
        res.status(500).json({ error: '分析失败' });
    }
});

router.get('/history', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT ar.*, u.username
             FROM analysis_records ar
             LEFT JOIN users u ON ar.user_id = u.id
             WHERE ar.user_id = $1
             ORDER BY ar.created_at DESC
             LIMIT 50`,
            [req.user.id]
        );
        res.json({ history: result.rows });
    } catch (error) {
        console.error('获取历史记录错误:', error);
        res.status(500).json({ error: '获取历史记录失败' });
    }
});

router.post('/save', authMiddleware, async (req, res) => {
    try {
        const { analysisType, analysisName, params, result } = req.body;

        const dbResult = await pool.query(
            `INSERT INTO analysis_records (user_id, analysis_type, analysis_name, params, result)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [req.user.id, analysisType, analysisName, JSON.stringify(params), JSON.stringify(result)]
        );

        res.status(201).json({
            message: '分析记录已保存',
            record: dbResult.rows[0]
        });
    } catch (error) {
        console.error('保存分析记录错误:', error);
        res.status(500).json({ error: '保存失败' });
    }
});

module.exports = router;
