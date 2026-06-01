const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'gis_nightlight',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
});

// 更多城市数据
const citiesData = [
    // 新增一线城市
    { code: 'CD', name: '成都市', lat: 104.0655, lng: 30.6595, baseIntensity: 78.5, area: 14335, population: 21190000, gdp: 20817.5 },
    { code: 'WH', name: '武汉市', lat: 114.3421, lng: 30.5844, baseIntensity: 82.3, area: 8569, population: 13648000, gdp: 18866.4 },
    { code: 'XA', name: '西安市', lat: 108.9542, lng: 34.2656, baseIntensity: 76.8, area: 10108, population: 13160000, gdp: 11486.5 },
    { code: 'HZ', name: '杭州市', lat: 120.1528, lng: 30.2875, baseIntensity: 84.5, area: 16853, population: 12376000, gdp: 18753.0 },
    { code: 'NJ', name: '南京市', lat: 118.7969, lng: 32.0603, baseIntensity: 83.2, area: 6587, population: 9423000, gdp: 16907.8 },
    { code: 'SU', name: '苏州市', lat: 120.6196, lng: 31.3260, baseIntensity: 85.6, area: 8657, population: 12911000, gdp: 24021.9 },
    { code: 'ZZ', name: '郑州市', lat: 113.6243, lng: 34.7466, baseIntensity: 75.2, area: 7567, population: 12742000, gdp: 12934.7 },
    { code: 'SY', name: '沈阳市', lat: 123.4291, lng: 41.8354, baseIntensity: 72.8, area: 12860, population: 9118000, gdp: 7695.8 },
    { code: 'DL', name: '大连市', lat: 121.6147, lng: 38.9140, baseIntensity: 74.5, area: 13238, population: 7451000, gdp: 8430.9 },
    { code: 'QD', name: '青岛市', lat: 120.3318, lng: 36.0671, baseIntensity: 77.3, area: 11282, population: 10256000, gdp: 14920.7 },
    
    // 新增省份数据
    { code: 'SD', name: '山东省', lat: 117.0200, lng: 36.6680, baseIntensity: 62.5, area: 157100, population: 101630000, gdp: 87435.1 },
    { code: 'YX', name: '河南省', lat: 113.6243, lng: 33.5373, baseIntensity: 52.8, area: 167000, population: 98720000, gdp: 61345.0 },
    { code: 'AH', name: '安徽省', lat: 117.2272, lng: 31.8252, baseIntensity: 48.6, area: 140100, population: 61270000, gdp: 45045.0 },
    { code: 'FJ', name: '福建省', lat: 119.3062, lng: 26.0789, baseIntensity: 58.2, area: 124000, population: 41880000, gdp: 53109.8 },
    { code: 'JX', name: '江西省', lat: 115.9268, lng: 28.6738, baseIntensity: 45.3, area: 166900, population: 45280000, gdp: 32074.7 },
    { code: 'GX', name: '广西壮族自治区', lat: 108.3200, lng: 22.8241, baseIntensity: 38.5, area: 236700, population: 50470000, gdp: 26300.8 },
    { code: 'YN', name: '云南省', lat: 102.7180, lng: 25.0406, baseIntensity: 32.6, area: 394000, population: 46930000, gdp: 28954.2 },
    { code: 'GZ', name: '贵州省', lat: 106.7073, lng: 26.5831, baseIntensity: 35.8, area: 176000, population: 38560000, gdp: 20164.6 },
    { code: 'NX', name: '宁夏回族自治区', lat: 106.2781, lng: 38.4663, baseIntensity: 38.2, area: 66400, population: 7250000, gdp: 5069.6 },
    { code: 'XJ', name: '新疆维吾尔自治区', lat: 87.6177, lng: 43.7928, baseIntensity: 28.5, area: 1660000, population: 25850000, gdp: 17741.3 },
    { code: 'NM', name: '内蒙古自治区', lat: 111.6708, lng: 40.8173, baseIntensity: 35.6, area: 1183000, population: 24000000, gdp: 23159.0 },
    { code: 'XZ', name: '西藏自治区', lat: 91.1322, lng: 29.6546, baseIntensity: 12.5, area: 1230000, population: 3648000, gdp: 2132.6 },
];

// 年份范围
const years = [2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023];

async function insertAdditionalData() {
    try {
        console.log('开始插入额外数据...');
        
        let count = 0;
        for (const city of citiesData) {
            for (const year of years) {
                // 计算该年份的灯光强度（逐年增长）
                const yearIndex = years.indexOf(year);
                const intensityGrowth = yearIndex * 2.5; // 每年增长约2.5
                const intensity = Math.min(95, city.baseIntensity - 15 + intensityGrowth + (Math.random() - 0.5) * 3);
                
                // GDP和人口增长
                const gdpGrowth = 1 + (year - 2010) * 0.08; // 年均增长约8%
                const popGrowth = 1 + (year - 2010) * 0.02; // 年均增长约2%
                const gdp = Math.round(city.gdp * gdpGrowth * 10) / 10;
                const population = Math.round(city.population * popGrowth);
                
                await pool.query(
                    `INSERT INTO night_light_data (region_code, region_name, year, light_intensity, area_km2, population, gdp, geom)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, ST_GeomFromText('POINT(${city.lat} ${city.lng})', 4326))
                     ON CONFLICT DO NOTHING`,
                    [city.code, city.name, year, Math.round(intensity * 10) / 10, city.area, population, gdp]
                );
                count++;
            }
        }
        
        console.log(`成功插入 ${count} 条数据！`);
        await pool.end();
    } catch (error) {
        console.error('插入数据失败:', error.message);
        process.exit(1);
    }
}

insertAdditionalData();
