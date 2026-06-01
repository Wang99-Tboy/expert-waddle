const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: '请先登录' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'gis_nightlight_secret_key_2024');

        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: '登录已过期，请重新登录' });
    }
};
