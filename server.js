require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// KẾT NỐI DATABASE MONGOOSE
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sales_management_system')
    .then(async () => {
        console.log('✅ Kết nối thành công tới MongoDB!');
        await forceSeedDatabase(); // Gọi hàm ép nạp lại dữ liệu mẫu
    })
    .catch(err => console.error('❌ Lỗi kết nối database:', err));

// --- ĐỊNH NGHĨA MODEL ---
const User = mongoose.model('User', new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    fullName: String,
    role: { type: String, default: 'Customer' }
}));

const Category = mongoose.model('Category', new mongoose.Schema({ name: String }));

const Product = mongoose.model('Product', new mongoose.Schema({
    name: String,
    price: Number,
    stock: Number,
    image: String,
    categoryId: mongoose.Schema.Types.ObjectId
}));

const Order = mongoose.model('Order', new mongoose.Schema({
    customer: String,
    items: Array,
    total: Number,
    status: { type: String, default: 'Đang xử lý' },
    review: { rating: Number, comment: String }
}, { timestamps: true }));

// --- HÀM ÉP BUỘC XÓA CŨ - NẠP MỚI DỮ LIỆU SẢN PHẨM ---
async function forceSeedDatabase() {
    try {
        // ÉP BUỘC: Xóa bỏ hoàn toàn dữ liệu rác cũ trong danh mục và sản phẩm
        await Category.deleteMany({});
        await Product.deleteMany({});
        console.log('🔄 Đang dọn dẹp database cũ và ép nạp sản phẩm mẫu...');

        // 1. Tạo Danh Mục Mới
        const catDienThoai = await new Category({ name: 'Điện thoại' }).save();
        const catLaptop = await new Category({ name: 'Laptop / Máy tính' }).save();
        const catPhuKien = await new Category({ name: 'Phụ kiện Smart' }).save();

        // 2. Mảng sản phẩm mẫu kèm link ảnh thật
        const sampleProducts = [
            {
                name: 'iPhone 15 Pro Max 256GB Titanium',
                price: 29990000,
                stock: 15,
                image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=500',
                categoryId: catDienThoai._id
            },
            {
                name: 'Samsung Galaxy S24 Ultra 512GB',
                price: 27990000,
                stock: 12,
                image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500',
                categoryId: catDienThoai._id
            },
            {
                name: 'MacBook Air M3 13-inch 2024',
                price: 26490000,
                stock: 8,
                image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500',
                categoryId: catLaptop._id
            },
            {
                name: 'Laptop Gaming ASUS ROG Strix G16',
                price: 34500000,
                stock: 5,
                image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500',
                categoryId: catLaptop._id
            },
            {
                name: 'Tai nghe Apple AirPods Pro Gen 2',
                price: 5690000,
                stock: 30,
                image: 'https://images.unsplash.com/photo-1588449668338-d134623fd875?w=500',
                categoryId: catPhuKien._id
            },
            {
                name: 'Đồng hồ thông minh Apple Watch Series 9',
                price: 9890000,
                stock: 20,
                image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500',
                categoryId: catPhuKien._id
            }
        ];

        await Product.insertMany(sampleProducts);
        console.log('📦 [THÀNH CÔNG] Đã làm mới và nạp 6 sản phẩm mẫu lên giao diện!');
    } catch (err) {
        console.error('❌ Lỗi nạp dữ liệu mẫu:', err);
    }
}

// --- ROUTE API LẤY SẢN PHẨM PHẢI LUÔN TRẢ VỀ MẢNG ---
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find({});
        res.setHeader('Cache-Control', 'no-store'); // Chống lưu cache rỗng
        res.json({ products: products || [] });
    } catch (err) {
        res.status(500).json({ products: [] });
    }
});

app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, password, fullName } = req.body;
        const user = new User({ username, password, fullName });
        await user.save();
        res.json({ success: true, message: '🎉 Đăng ký tài khoản thành công!' });
    } catch (err) { res.json({ success: false, message: 'Tài khoản đã tồn tại!' }); }
});

app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username, password });
    if (user) {
        res.json({ success: true, user: { username: user.username, fullName: user.fullName, role: user.role } });
    } else { res.json({ success: false, message: 'Sai tài khoản hoặc mật khẩu!' }); }
});

app.get('/api/admin/stats', async (req, res) => {
    const orders = await Order.find() || [];
    const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalCustomers = await User.countDocuments({ role: 'Customer' });
    res.json({ totalRevenue, totalOrders: orders.length, totalCustomers });
});

app.get('/api/admin/customers', async (req, res) => { res.json({ customers: await User.find({ role: 'Customer' }) }); });
app.get('/api/admin/reviews', async (req, res) => { res.json({ reviews: await Order.find({ 'review.rating': { $gt: 0 } }) }); });
app.get('/api/categories', async (req, res) => { res.json({ categories: await Category.find() }); });
app.post('/api/admin/category', async (req, res) => { const cat = new Category(req.body); await cat.save(); res.json({ message: 'Thêm thành công!' }); });
app.delete('/api/admin/category/:id', async (req, res) => { await Category.findByIdAndDelete(req.params.id); res.json({ message: 'Xóa thành công!' }); });
app.post('/api/admin/product', async (req, res) => { const prod = new Product(req.body); await prod.save(); res.json({ message: 'Thêm sản phẩm thành công!' }); });
app.delete('/api/admin/product/:id', async (req, res) => { await Product.findByIdAndDelete(req.params.id); res.json({ message: 'Xóa thành công!' }); });
app.post('/api/orders', async (req, res) => { const order = new Order(req.body); await order.save(); res.json({ success: true, message: '🎉 Đặt hàng thành công!' }); });
app.get('/api/admin/orders', async (req, res) => { res.json({ orders: await Order.find().sort({ createdAt: -1 }) }); });
app.get('/api/orders/user/:username', async (req, res) => { res.json({ orders: await Order.find({ customer: req.params.username }) }); });
app.put('/api/admin/order-status', async (req, res) => { await Order.findByIdAndUpdate(req.body.orderId, { status: req.body.status }); res.json({ message: 'Cập nhật thành công!' }); });
app.post('/api/orders/review', async (req, res) => { await Order.findByIdAndUpdate(req.body.orderId, { review: { rating: req.body.rating, comment: req.body.comment } }); res.json({ message: 'Gửi đánh giá thành công!' }); });

app.get('*', (req, res) => { res.sendFile(path.join(__dirname, 'public', 'index.html')); });

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 HỆ THỐNG CHẠY TẠI: http://localhost:${PORT}`));