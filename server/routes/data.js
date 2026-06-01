const express = require('express');
const router = express.Router();
const pool = require('../config/database');

router.get('/regions', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT DISTINCT region_code, region_name FROM night_light_data ORDER BY region_name'
        );
        res.json({ regions: result.rows });
    } catch (error) {
        console.error('获取区域列表错误:', error);
        res.status(500).json({ error: '获取区域列表失败' });
    }
});

router.get('/light/:year', async (req, res) => {
    try {
        const { year } = req.params;
        const result = await pool.query(
            `SELECT id, region_code, region_name, year, light_intensity,
                    area_km2, population, gdp,
                    ST_X(geom) as lng, ST_Y(geom) as lat
             FROM night_light_data
             WHERE year = $1
             ORDER BY light_intensity DESC`,
            [year]
        );
        res.json({ data: result.rows });
    } catch (error) {
        console.error('获取灯光数据错误:', error);
        res.status(500).json({ error: '获取灯光数据失败' });
    }
});

router.get('/compare', async (req, res) => {
    try {
        const { regions, years } = req.query;
        const regionCodes = regions ? regions.split(',') : ['SH', 'BJ', 'GD', 'JS', 'ZJ'];
        const yearList = years ? years.split(',').map(y => parseInt(y)) : [2015, 2020, 2023];

        const placeholders = regionCodes.map((_, i) => `$${i + 1}`).join(',');
        const yearPlaceholders = yearList.map((_, i) => `$${i + regionCodes.length + 1}`).join(',');

        const result = await pool.query(
            `SELECT region_code, region_name, year, light_intensity, population, gdp
             FROM night_light_data
             WHERE region_code IN (${placeholders})
               AND year IN (${yearPlaceholders})
             ORDER BY region_name, year`,
            [...regionCodes, ...yearList]
        );

        res.json({ data: result.rows });
    } catch (error) {
        console.error('获取对比数据错误:', error);
        res.status(500).json({ error: '获取对比数据失败' });
    }
});

router.get('/trend/:regionCode', async (req, res) => {
    try {
        const { regionCode } = req.params;
        const result = await pool.query(
            `SELECT year, light_intensity, population, gdp
             FROM night_light_data
             WHERE region_code = $1
             ORDER BY year`,
            [regionCode]
        );
        res.json({ data: result.rows });
    } catch (error) {
        console.error('获取趋势数据错误:', error);
        res.status(500).json({ error: '获取趋势数据失败' });
    }
});

router.get('/stats', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                COUNT(DISTINCT region_code) as total_regions,
                AVG(light_intensity) as avg_intensity,
                MAX(light_intensity) as max_intensity,
                MIN(light_intensity) as min_intensity,
                SUM(area_km2) as total_area
             FROM night_light_data
             WHERE year = 2023`
        );

        const topRegions = await pool.query(
            `SELECT region_name, light_intensity
             FROM night_light_data
             WHERE year = 2023
             ORDER BY light_intensity DESC
             LIMIT 10`
        );

        res.json({
            summary: result.rows[0],
            topRegions: topRegions.rows
        });
    } catch (error) {
        console.error('获取统计数据错误:', error);
        res.status(500).json({ error: '获取统计数据失败' });
    }
});

router.get('/brightness-distribution/:year', async (req, res) => {
    try {
        const { year } = req.params;
        const result = await pool.query(
            `SELECT
                CASE
                    WHEN light_intensity >= 80 THEN '高亮度区 (>80)'
                    WHEN light_intensity >= 60 THEN '中高亮度 (60-80)'
                    WHEN light_intensity >= 40 THEN '中亮度 (40-60)'
                    WHEN light_intensity >= 20 THEN '低亮度 (20-40)'
                    ELSE '极低亮度 (<20)'
                END as category,
                COUNT(*) as count,
                AVG(light_intensity) as avg_intensity
             FROM night_light_data
             WHERE year = $1
             GROUP BY category
             ORDER BY avg_intensity DESC`,
            [year]
        );
        res.json({ distribution: result.rows });
    } catch (error) {
        console.error('获取亮度分布错误:', error);
        res.status(500).json({ error: '获取亮度分布失败' });
    }
});

module.exports = router;
