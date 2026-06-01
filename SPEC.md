# 夜间灯光GIS综合分析平台 - 规格说明书

## 1. 项目概述

### 项目名称
**N-Light GIS** - 夜间灯光GIS综合分析平台

### 核心功能
基于夜间灯光遥感数据的综合型GIS网站，提供数据可视化、空间分析、时序变化分析等功能

### 目标用户
- GIS课程学生和教师
- 城市规划研究人员
- 区域经济分析师

---

## 2. 技术架构

### 前端技术
- **地图引擎**: Leaflet + OpenLayers
- **可视化图表**: ECharts
- **UI框架**: Bootstrap 5 + 自定义CSS
- ** JavaScript**: ES6+

### 后端技术
- **运行环境**: Node.js
- **框架**: Express.js
- **数据库**: PostgreSQL 15 + PostGIS扩展
- **认证**: JWT (JSON Web Token)

### 项目结构
```
gis-night-light/
├── server/                 # 后端服务
│   ├── routes/            # API路由
│   ├── controllers/       # 控制器
│   ├── models/            # 数据模型
│   ├── middleware/        # 中间件
│   ├── config/            # 配置文件
│   ├── utils/             # 工具函数
│   └── app.js             # 应用入口
├── public/                # 前端静态文件
│   ├── css/               # 样式文件
│   ├── js/                # JavaScript文件
│   ├── images/            # 图片资源
│   └── pages/             # HTML页面
├── database/               # 数据库相关
│   └── init.sql           # 初始化脚本
├── package.json
└── README.md
```

---

## 3. 功能模块

### 3.1 用户认证系统
- ✅ 用户注册（用户名、邮箱、密码）
- ✅ 用户登录（JWT令牌认证）
- ✅ 密码加密存储（bcrypt）
- ✅ 会话管理

### 3.2 地图展示模块
- ✅ 全球/区域夜间灯光地图底图
- ✅ 灯光数据叠加层显示
- ✅ 地图缩放、平移、定位
- ✅ 多种底图切换（卫星图、街道图、深色主题）
- ✅ 灯光数据图例说明

### 3.3 数据可视化模块
- ✅ 区域灯光强度柱状图
- ✅ 灯光强度分布饼图
- ✅ 经济指标与灯光强度关系散点图
- ✅ 区域排名TOP10排行榜

### 3.4 空间分析模块
- ✅ 区域查询（点击/框选）
- ✅ 缓冲区分析（自定义半径）
- ✅ 区域统计（灯光总量、平均强度）
- ✅ 多区域对比分析

### 3.5 时序变化分析
- ✅ 年份选择器（2015-2023）
- ✅ 灯光变化动画展示
- ✅ 灯光变化率计算
- ✅ 灯光趋势图（折线图）

### 3.6 专题图制作
- ✅ 专题图模板选择
- ✅ 图例设计
- ✅ 导出PNG图片
- ✅ 打印友好布局

---

## 4. 数据库设计

### 用户表 (users)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL PRIMARY KEY | 用户ID |
| username | VARCHAR(50) UNIQUE | 用户名 |
| email | VARCHAR(100) UNIQUE | 邮箱 |
| password_hash | VARCHAR(255) | 加密密码 |
| created_at | TIMESTAMP | 创建时间 |

### 夜间灯光数据表 (night_light_data)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL PRIMARY KEY | 数据ID |
| region_code | VARCHAR(20) | 区域代码 |
| region_name | VARCHAR(100) | 区域名称 |
| year | INTEGER | 年份 |
| light_intensity | FLOAT | 灯光强度值 |
| geom | GEOMETRY | 几何图形(PostGIS) |

### 分析记录表 (analysis_records)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL PRIMARY KEY | 记录ID |
| user_id | INTEGER FK | 用户ID |
| analysis_type | VARCHAR(50) | 分析类型 |
| params | JSONB | 分析参数 |
| result | JSONB | 分析结果 |
| created_at | TIMESTAMP | 创建时间 |

---

## 5. API接口设计

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/profile` - 获取用户信息

### 数据接口
- `GET /api/data/regions` - 获取区域列表
- `GET /api/data/light/:year` - 获取指定年份灯光数据
- `GET /api/data/compare` - 获取多区域对比数据

### 分析接口
- `POST /api/analysis/query` - 区域查询
- `POST /api/analysis/buffer` - 缓冲区分析
- `POST /api/analysis/statistics` - 区域统计
- `GET /api/analysis/history` - 历史分析记录

---

## 6. 页面结构

### 登录页 (login.html)
- 整合现有login.htm设计
- 用户名/邮箱 + 密码登录
- 注册链接
- 记住登录状态

### 首页/仪表盘 (index.html)
- 顶部导航栏
- 地图主显示区
- 左侧工具栏
- 右侧数据面板
- 底部状态栏

### 数据可视化页 (visualization.html)
- 多种图表切换
- 区域选择器
- 图表交互功能

### 时序分析页 (timeline.html)
- 年份滑块
- 变化动画控件
- 趋势图表

### 个人中心 (profile.html)
- 用户信息展示
- 分析历史记录
- 设置选项

---

## 7. 视觉设计

### 配色方案
- **主色**: #1a1a2e (深蓝色夜空)
- **次要色**: #16213e (深蓝灰)
- **强调色**: #e94560 (灯光红)
- **灯光色**: #f39c12 (橙黄灯色)
- **背景色**: #0f0f23 (近黑)
- **文字色**: #eaeaea (浅灰白)
- **成功色**: #00d9a5 (青绿)
- **警告色**: #ffc107 (金黄)

### 地图主题
- 深色主题背景地图
- 灯光数据采用渐变色：黑→紫→红→橙→黄→白
- 强调数据的可视化效果

### 设计风格
- 现代扁平化设计
- 卡片式布局
- 圆角元素 (border-radius: 8px)
- 微妙阴影效果
- 动画过渡效果

---

## 8. 模拟数据结构

由于使用模拟数据，我们将创建以下示例数据：

### 区域数据
覆盖中国主要城市/地区：
- 北京市、上海市、广州市、深圳市
- 四川省、广东省、浙江省、江苏省
- 长江三角洲、珠江三角洲、京津冀地区

### 年份数据
2015-2023年的年度灯光强度数据

### 灯光强度分布
- 高亮度区：> 80 (大城市中心)
- 中高亮度：60-80 (城区)
- 中亮度：40-60 (郊区)
- 低亮度：20-40 (乡镇)
- 极低亮度：< 20 (农村)

---

## 9. 部署说明

### 环境要求
- Node.js >= 16.x
- PostgreSQL >= 15
- PostGIS扩展

### 安装步骤
1. 安装PostgreSQL并启用PostGIS
2. 运行数据库初始化脚本
3. 安装Node.js依赖
4. 配置环境变量
5. 启动服务

### 启动命令
```bash
npm install
npm run init-db
npm start
```

---

## 10. 开发进度追踪

- [x] SPEC.md 规格说明
- [ ] 项目结构创建
- [ ] 数据库初始化
- [ ] 后端API开发
- [ ] 前端页面开发
- [ ] 地图功能集成
- [ ] 数据可视化集成
- [ ] 空间分析功能
- [ ] 时序分析功能
- [ ] 测试与调试
