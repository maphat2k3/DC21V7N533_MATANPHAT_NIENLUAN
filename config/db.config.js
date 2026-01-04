/**
 * Cấu hình kết nối MySQL và cổng chạy server
 */

const mysql = require('mysql2/promise');

// Kết nối MySQL (XAMPP)
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
});

// Xuất cấu hình cho toàn hệ thống
module.exports = {
    app: {
        port: process.env.PORT || 3000,
    },
    db,
};
