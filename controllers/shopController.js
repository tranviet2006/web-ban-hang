const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');

exports.getCategories = async (req, res) => {
    try { res.json({ categories: await Category.find().sort({ name: 1 }) }); } 
    catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getProducts = async (req, res) => {
    try {
        const { search, categoryId } = req.query;
        let query = {};
        if (search) query.name = { $regex: search, $options: 'i' };
        if (categoryId) query.categoryId = categoryId;
        const products = await Product.find(query).populate('categoryId').sort({ createdAt: -1 });
        res.json({ products });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.checkout = async (req, res) => {
    try {
        const { cartItems, paymentMethod } = req.body;
        if (!cartItems || cartItems.length === 0) return res.status(400).json({ message: "Giỏ hàng trống!" });

        let total = 0; let checkedItems = [];
        for (let item of cartItems) {
            const product = await Product.findById(item.productId);
            if (!product || product.stock < item.quantity) {
                return res.status(400).json({ message: `Sản phẩm ${product ? product.name : 'Không rõ'} không đủ tồn kho!` });
            }
            product.stock -= item.quantity; await product.save();
            total += product.price * item.quantity;
            checkedItems.push({ productId: product._id, name: product.name, price: product.price, quantity: item.quantity });
        }

        const newOrder = new Order({
            customer: req.user.username, items: checkedItems, total, paymentMethod,
            paymentStatus: paymentMethod === 'ONLINE' ? 'Đã thanh toán (Ví)' : 'Chưa thanh toán (COD)', status: 'Đang xử lý'
        });
        await newOrder.save();
        res.status(201).json({ message: "Đặt hàng thành công!", order: newOrder });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.trackOrders = async (req, res) => {
    try { res.json({ orders: await Order.find({ customer: req.user.username }).sort({ createdAt: -1 }) }); } 
    catch (err) { res.status(500).json({ message: err.message }); }
};

exports.addReview = async (req, res) => {
    try {
        const { orderId, rating, comment } = req.body;
        const order = await Order.findOne({ _id: orderId, customer: req.user.username });
        if (!order) return res.status(404).json({ message: "Không tìm thấy đơn hàng!" });
        if (order.status !== 'Đã giao') return res.status(400).json({ message: "Chỉ được phản hồi khi đã nhận hàng thành công!" });

        order.review = { rating: Number(rating), comment };
        await order.save();
        res.json({ message: "Đã gửi phản hồi thành công!" });
    } catch (err) { res.status(500).json({ message: err.message }); }
};