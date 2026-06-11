const mongoose = require('mongoose');
const orderSchema = new mongoose.Schema({
    customer: { type: String, default: 'Khách vãng lai' },
    items: [{
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        quantity: Number,
        price: Number
    }],
    total: { type: Number, default: 0 },
    paymentStatus: { type: String, default: 'Đã thanh toán' },
    status: { type: String, default: 'Đang xử lý' },
    review: {
        rating: { type: Number, default: 0 },
        comment: { type: String, default: '' }
    }
}, { timestamps: true });
module.exports = mongoose.model('Order', orderSchema);