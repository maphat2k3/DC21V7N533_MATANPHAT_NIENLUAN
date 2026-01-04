// routes/contact.route.js
const express = require('express');
const router = express.Router();

router.post('/', (req, res) => {
    const { name, email, message } = req.body;
    console.log("Nhận liên hệ từ:", name);
    // Ở đây bạn có thể lưu vào DB hoặc chỉ cần trả về thành công
    res.status(200).json({ message: "Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi sớm." });
});

module.exports = router;