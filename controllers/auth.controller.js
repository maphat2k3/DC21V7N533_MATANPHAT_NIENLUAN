/**
 * Xử lý đăng ký và đăng nhập người dùng
 */

const { db } = require('../config/db.config');
const bcrypt = require('bcrypt');

const saltRounds = 10;

/* Đăng ký */
exports.register = async (req, res) => {
    const { fullname, phone, password, address } = req.body;

    if (!fullname || !phone || !password) {
        return res.status(400).json({ message: 'Thiếu thông tin bắt buộc.' });
    }

    try {
        const [users] = await db.query(
            'SELECT phone FROM users WHERE phone = ?',
            [phone]
        );

        if (users.length > 0) {
            return res.status(409).json({ message: 'Số điện thoại đã tồn tại.' });
        }

        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const [result] = await db.query(
            'INSERT INTO users (fullname, phone, password, address, role) VALUES (?, ?, ?, ?, ?)',
            [fullname, phone, hashedPassword, address, 'user']
        );

        res.status(201).json({
            message: 'Đăng ký thành công.',
            userId: result.insertId,
        });
    } catch (err) {
        res.status(500).json({ message: 'Lỗi server.' });
    }
};

/* Đăng nhập */
exports.login = async (req, res) => {
    const { phone, password } = req.body;

    try {
        const [users] = await db.query(
            'SELECT * FROM users WHERE phone = ?',
            [phone]
        );

        if (users.length === 0) {
            return res.status(401).json({ message: 'Sai thông tin đăng nhập.' });
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Sai thông tin đăng nhập.' });
        }

        res.status(200).json({
            message: 'Đăng nhập thành công.',
            user: {
                id: user.id,
                fullname: user.fullname,
                phone: user.phone,
                role: user.role,
            },
            token: `token_${user.id}_${user.role}`,
        });
    } catch (err) {
        res.status(500).json({ message: 'Lỗi server.' });
    }
};
