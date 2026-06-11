const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // CƠ CHẾ BẢO HIỂM: Nếu process.env.MONGODB_URI bị undefined, tự động lấy link localhost bên dưới
        const dbURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sales_management_system';
        
        console.log('🔄 Đang kết nối tới cơ sở dữ liệu MongoDB...');
        await mongoose.connect(dbURI);
        console.log('✅ Kết nối thành công tới cơ sở dữ liệu MongoDB!');
    } catch (err) {
        console.error('❌ Thất bại kết nối cơ sở dữ liệu:', err.message);
    }
};

module.exports = connectDB;