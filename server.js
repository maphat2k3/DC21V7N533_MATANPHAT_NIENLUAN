/**
 * server.js
 * Khởi tạo Express server, cấu hình middleware, routes và xử lý lỗi
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const config = require('./config/db.config');
const ApiError = require('./api-error');

const authRoutes = require('./routes/auth.route');
const productRoutes = require('./routes/product.route');
const contactRoutes = require('./routes/contact.route');

const app = express();

/* Middleware */
app.use(express.json());
app.use(cors());

/* Serve frontend */
app.use(express.static(path.join(__dirname, 'public')));

/* Routes */
app.use('/api', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/contacts', contactRoutes);

/* Handle 404 */
app.use((req, res, next) => {
    next(new ApiError(404, 'Resource not found'));
});

/* Error handler */
app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({
        message: err.message || 'Internal Server Error',
    });
});

/* Start server */
const PORT = config.app.port || 3000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
