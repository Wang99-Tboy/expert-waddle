-- 夜间灯光GIS综合分析平台 数据库初始化脚本
-- PostgreSQL + PostGIS

-- 创建数据库（需要在postgres中执行: CREATE DATABASE gis_nightlight;）

-- 启用PostGIS扩展
CREATE EXTENSION IF NOT EXISTS postgis;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 夜间灯光数据表
CREATE TABLE IF NOT EXISTS night_light_data (
    id SERIAL PRIMARY KEY,
    region_code VARCHAR(20) NOT NULL,
    region_name VARCHAR(100) NOT NULL,
    year INTEGER NOT NULL,
    light_intensity FLOAT NOT NULL,
    area_km2 FLOAT,
    population BIGINT,
    gdp FLOAT,
    geom GEOMETRY(GEOMETRY, 4326),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 分析记录表
CREATE TABLE IF NOT EXISTS analysis_records (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    analysis_type VARCHAR(50) NOT NULL,
    analysis_name VARCHAR(100),
    params JSONB,
    result JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建空间索引
CREATE INDEX IF NOT EXISTS idx_light_data_geom ON night_light_data USING GIST(geom);
CREATE INDEX IF NOT EXISTS idx_light_data_year ON night_light_data(year);
CREATE INDEX IF NOT EXISTS idx_light_data_region ON night_light_data(region_code);

-- 创建视图：区域年度统计
CREATE OR REPLACE VIEW region_yearly_stats AS
SELECT
    region_code,
    region_name,
    year,
    light_intensity,
    area_km2,
    population,
    gdp,
    CASE
        WHEN light_intensity >= 80 THEN '高亮度区'
        WHEN light_intensity >= 60 THEN '中高亮度'
        WHEN light_intensity >= 40 THEN '中亮度'
        WHEN light_intensity >= 20 THEN '低亮度'
        ELSE '极低亮度'
    END as brightness_level
FROM night_light_data;

-- 插入模拟数据：中国主要城市和区域
INSERT INTO night_light_data (region_code, region_name, year, light_intensity, area_km2, population, gdp, geom) VALUES
-- 华北地区
('BJ', '北京市', 2023, 92.5, 16410, 21893000, 41610.9, ST_GeomFromText('POINT(116.4074 39.9042)', 4326)),
('BJ', '北京市', 2020, 89.3, 16410, 21893000, 36102.6, ST_GeomFromText('POINT(116.4074 39.9042)', 4326)),
('BJ', '北京市', 2015, 85.6, 16410, 19612368, 23014.8, ST_GeomFromText('POINT(116.4074 39.9042)', 4326)),
('TJ', '天津市', 2023, 85.2, 11966, 13866009, 16311.9, ST_GeomFromText('POINT(117.3616 39.3434)', 4326)),
('TJ', '天津市', 2020, 82.1, 11966, 13866009, 14083.7, ST_GeomFromText('POINT(117.3616 39.3434)', 4326)),
('TJ', '天津市', 2015, 78.9, 11966, 12938693, 9272.1, ST_GeomFromText('POINT(117.3616 39.3434)', 4326)),
('HE', '河北省', 2023, 52.3, 187700, 74256000, 43944.1, ST_GeomFromText('POINT(114.5149 38.0428)', 4326)),

-- 华东地区
('SH', '上海市', 2023, 94.8, 6340, 24872000, 44652.8, ST_GeomFromText('POINT(121.4737 31.2304)', 4326)),
('SH', '上海市', 2020, 91.5, 6340, 24872000, 38700.6, ST_GeomFromText('POINT(121.4737 31.2304)', 4326)),
('SH', '上海市', 2015, 87.2, 6340, 24150000, 25123.5, ST_GeomFromText('POINT(121.4737 31.2304)', 4326)),
('JS', '江苏省', 2023, 68.5, 102600, 85150000, 127302.9, ST_GeomFromText('POINT(118.7969 32.0603)', 4326)),
('JS', '江苏省', 2020, 65.2, 102600, 84770000, 102719.0, ST_GeomFromText('POINT(118.7969 32.0603)', 4326)),
('JS', '江苏省', 2015, 61.8, 102600, 79760000, 70116.4, ST_GeomFromText('POINT(118.7969 32.0603)', 4326)),
('ZJ', '浙江省', 2023, 71.2, 105500, 65770000, 77715.4, ST_GeomFromText('POINT(120.1528 30.2875)', 4326)),
('ZJ', '浙江省', 2020, 68.4, 105500, 64680000, 64613.0, ST_GeomFromText('POINT(120.1528 30.2875)', 4326)),
('ZJ', '浙江省', 2015, 64.1, 105500, 58550000, 42886.3, ST_GeomFromText('POINT(120.1528 30.2875)', 4326)),

-- 华南地区
('GD', '广东省', 2023, 75.6, 179800, 126840000, 129118.6, ST_GeomFromText('POINT(113.2664 23.1291)', 4326)),
('GD', '广东省', 2020, 72.3, 179800, 126240000, 110760.9, ST_GeomFromText('POINT(113.2664 23.1291)', 4326)),
('GD', '广东省', 2015, 68.7, 179800, 108500000, 72812.6, ST_GeomFromText('POINT(113.2664 23.1291)', 4326)),
('GZ', '广州市', 2023, 88.3, 7434, 18873000, 28839.0, ST_GeomFromText('POINT(113.2644 23.1291)', 4326)),
('GZ', '广州市', 2020, 85.6, 7434, 18676000, 25019.1, ST_GeomFromText('POINT(113.2644 23.1291)', 4326)),
('GZ', '广州市', 2015, 81.2, 7434, 16650000, 18100.4, ST_GeomFromText('POINT(113.2644 23.1291)', 4326)),
('SZ', '深圳市', 2023, 91.7, 1997, 17660000, 32387.7, ST_GeomFromText('POINT(114.0579 22.5431)', 4326)),
('SZ', '深圳市', 2020, 88.4, 1997, 17560000, 27670.2, ST_GeomFromText('POINT(114.0579 22.5431)', 4326)),
('SZ', '深圳市', 2015, 84.1, 1997, 11380000, 17502.9, ST_GeomFromText('POINT(114.0579 22.5431)', 4326)),

-- 西南地区
('SC', '四川省', 2023, 48.5, 486000, 83720000, 56749.8, ST_GeomFromText('POINT(104.0655 30.6595)', 4326)),
('SC', '四川省', 2020, 45.2, 486000, 83670000, 48598.8, ST_GeomFromText('POINT(104.0655 30.6595)', 4326)),
('SC', '四川省', 2015, 41.8, 486000, 82040000, 30103.1, ST_GeomFromText('POINT(104.0655 30.6595)', 4326)),
('CQ', '重庆市', 2023, 65.8, 82400, 32120000, 29129.0, ST_GeomFromText('POINT(106.5516 29.5630)', 4326)),
('CQ', '重庆市', 2020, 62.4, 82400, 32054000, 25002.8, ST_GeomFromText('POINT(106.5516 29.5630)', 4326)),
('CQ', '重庆市', 2015, 58.7, 82400, 30160000, 15600.0, ST_GeomFromText('POINT(106.5516 29.5630)', 4326)),

-- 华中地区
('HB', '湖北省', 2023, 55.3, 185900, 58300000, 53734.9, ST_GeomFromText('POINT(114.3421 30.5844)', 4326)),
('HB', '湖北省', 2020, 52.1, 185900, 57750000, 43443.5, ST_GeomFromText('POINT(114.3421 30.5844)', 4326)),
('HB', '湖北省', 2015, 48.6, 185900, 58510000, 29550.3, ST_GeomFromText('POINT(114.3421 30.5844)', 4326)),
('HN', '湖南省', 2023, 51.2, 211800, 66220000, 48670.4, ST_GeomFromText('POINT(112.9388 28.2362)', 4326)),
('HN', '湖南省', 2020, 48.5, 211800, 66440000, 41781.5, ST_GeomFromText('POINT(112.9388 28.2362)', 4326)),
('HN', '湖南省', 2015, 45.2, 211800, 67800000, 28902.3, ST_GeomFromText('POINT(112.9388 28.2362)', 4326)),

-- 东北地区
('LN', '辽宁省', 2023, 58.6, 148600, 42591000, 28975.1, ST_GeomFromText('POINT(123.4291 41.8354)', 4326)),
('LN', '辽宁省', 2020, 55.8, 148600, 43590000, 25115.0, ST_GeomFromText('POINT(123.4291 41.8354)', 4326)),
('LN', '辽宁省', 2015, 52.4, 148600, 43820000, 22691.4, ST_GeomFromText('POINT(123.4291 41.8354)', 4326)),
('HL', '黑龙江省', 2023, 42.3, 473000, 31250000, 15901.0, ST_GeomFromText('POINT(126.5340 45.8038)', 4326)),
('HL', '黑龙江省', 2020, 40.1, 473000, 37510000, 13698.5, ST_GeomFromText('POINT(126.5340 45.8038)', 4326)),
('HL', '黑龙江省', 2015, 38.5, 473000, 38330000, 11827.0, ST_GeomFromText('POINT(126.5340 45.8038)', 4326)),

-- 西北地区
('SX', '陕西省', 2023, 56.8, 205600, 39560000, 32772.7, ST_GeomFromText('POINT(108.9542 34.2656)', 4326)),
('SX', '陕西省', 2020, 53.5, 205600, 39530000, 26181.9, ST_GeomFromText('POINT(108.9542 34.2656)', 4326)),
('SX', '陕西省', 2015, 49.8, 205600, 37930000, 18021.9, ST_GeomFromText('POINT(108.9542 34.2656)', 4326)),
('GS', '甘肃省', 2023, 35.2, 425000, 25020000, 11201.6, ST_GeomFromText('POINT(103.8266 36.0607)', 4326)),
('GS', '甘肃省', 2020, 33.5, 425000, 25020000, 9016.7, ST_GeomFromText('POINT(103.8266 36.0607)', 4326)),
('GS', '甘肃省', 2015, 31.8, 425000, 25500000, 6556.0, ST_GeomFromText('POINT(103.8266 36.0607)', 4326)),

-- 港澳台地区
('HK', '香港特别行政区', 2023, 89.5, 1106, 7482000, 27749.5, ST_GeomFromText('POINT(114.1777 22.3036)', 4326)),
('HK', '香港特别行政区', 2020, 86.2, 1106, 7482000, 24103.7, ST_GeomFromText('POINT(114.1777 22.3036)', 4326)),
('HK', '香港特别行政区', 2015, 82.8, 1106, 7292400, 18044.1, ST_GeomFromText('POINT(114.1777 22.3036)', 4326)),
('TW', '台湾省', 2023, 82.3, 36193, 23560000, 48900.0, ST_GeomFromText('POINT(121.5654 25.0330)', 4326)),
('TW', '台湾省', 2020, 79.5, 36193, 23560000, 42568.3, ST_GeomFromText('POINT(121.5654 25.0330)', 4326)),
('TW', '台湾省', 2015, 76.2, 36193, 23492000, 32620.5, ST_GeomFromText('POINT(121.5654 25.0330)', 4326));

-- 插入测试用户（密码: admin123）
INSERT INTO users (username, email, password_hash) VALUES
('admin', 'admin@example.com', '$2a$10$iL/RTHcCBlFUWxTrVxrf8eB8c48XqyVRi.XCKUHOULmRPEZWqE..2'),
('test', 'test@example.com', '$2a$10$iL/RTHcCBlFUWxTrVxrf8eB8c48XqyVRi.XCKUHOULmRPEZWqE..2');

-- 创建分析记录示例
INSERT INTO analysis_records (user_id, analysis_type, analysis_name, params, result) VALUES
(1, 'buffer', '上海市缓冲区分析', '{"radius": 50, "unit": "km"}', '{"area": 7850, "avg_intensity": 87.5}'),
(1, 'statistics', '广东省灯光统计', '{"year": 2023}', '{"total_intensity": 75.6, "rank": 3}');
