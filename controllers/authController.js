const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    try {
        const { username, password, fullName, role } = req.body;
        if (!username || !password || !fullName) return res.status(400).json({ message: "Vui lòng điền đủ thông tin!" });

        let userExists = await User.findOne({ username });
        if (userExists) return res.status(400).json({ message: "Tài khoản đã tồn tại!" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({ username, password: hashedPassword, fullName, role: role || 'Customer' });
        await newUser.save();
        res.status(201).json({ message: "Đăng ký thành công!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        if (!user) return res.status(400).json({ message: "Tài khoản hoặc mật khẩu không đúng!" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Tài khoản hoặc mật khẩu không đúng!" });

        const token = jwt.sign({ id: user._id, username: user.username, role: user.role }, process.env.JWT_SECRET, { expiresIn: '24h' });
        res.json({ message: "Đăng nhập thành công!", token, username: user.username, role: user.role });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};