/**
 * Xử lý CRUD sản phẩm
 */

const { db } = require('../config/db.config');
const ApiError = require('../api-error');

/* Thêm sản phẩm */
exports.create = async (req, res, next) => {
    const { name, price, description, image_url, category } = req.body;

    if (!name || !price) {
        return next(new ApiError(400, 'Thiếu tên hoặc giá sản phẩm.'));
    }

    try {
        const [result] = await db.query(
            'INSERT INTO products (name, price, description, image_url, category) VALUES (?, ?, ?, ?, ?)',
            [name, price, description, image_url, category]
        );

        res.status(201).json({
            message: 'Thêm sản phẩm thành công.',
            productId: result.insertId,
        });
    } catch (err) {
        next(new ApiError(500, 'Lỗi server.'));
    }
};

/* Lấy danh sách sản phẩm */
exports.findAll = async (req, res, next) => {
    try {
        const [products] = await db.query(
            'SELECT * FROM products WHERE is_active = TRUE ORDER BY id DESC'
        );

        res.status(200).json(products);
    } catch (err) {
        next(new ApiError(500, 'Lỗi server.'));
    }
};

/* Lấy chi tiết sản phẩm */
exports.findOne = async (req, res, next) => {
    const { id } = req.params;

    try {
        const [products] = await db.query(
            'SELECT * FROM products WHERE id = ? AND is_active = TRUE',
            [id]
        );

        if (products.length === 0) {
            return next(new ApiError(404, 'Không tìm thấy sản phẩm.'));
        }

        res.status(200).json(products[0]);
    } catch (err) {
        next(new ApiError(500, 'Lỗi server.'));
    }
};

/* Cập nhật sản phẩm */
exports.update = async (req, res, next) => {
    const { id } = req.params;
    const { name, price, description, image_url, category, is_active } = req.body;

    if (!name || !price) {
        return next(new ApiError(400, 'Thiếu tên hoặc giá sản phẩm.'));
    }

    try {
        const [result] = await db.query(
            'UPDATE products SET name=?, price=?, description=?, image_url=?, category=?, is_active=? WHERE id=?',
            [name, price, description, image_url, category, is_active, id]
        );

        if (result.affectedRows === 0) {
            return next(new ApiError(404, 'Không tìm thấy sản phẩm.'));
        }

        res.status(200).json({ message: 'Cập nhật sản phẩm thành công.' });
    } catch (err) {
        next(new ApiError(500, 'Lỗi server.'));
    }
};

/* Xóa sản phẩm (soft delete) */
exports.delete = async (req, res, next) => {
    const { id } = req.params;

    try {
        const [result] = await db.query(
            'UPDATE products SET is_active = FALSE WHERE id=?',
            [id]
        );

        if (result.affectedRows === 0) {
            return next(new ApiError(404, 'Không tìm thấy sản phẩm.'));
        }

        res.status(200).json({ message: 'Xóa sản phẩm thành công.' });
    } catch (err) {
        next(new ApiError(500, 'Lỗi server.'));
    }
};
