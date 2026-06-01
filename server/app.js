require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, '../public')));

const authRoutes = require('./routes/auth');
const dataRoutes = require('./routes/data');
const analysisRoutes = require('./routes/analysis');

app.use('/api/auth', authRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/analysis', analysisRoutes);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/pages/login.html'));
});

app.get('/index', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/pages/index.html'));
});

app.get('/visualization', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/pages/visualization.html'));
});

app.get('/timeline', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/pages/timeline.html'));
});

app.get('/profile', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/pages/profile.html'));
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: '服务器内部错误' });
});

app.listen(PORT, () => {
    console.log(`夜间灯光GIS平台服务器运行在 http://localhost:${PORT}`);
});
