exports.getAllOrders = async (req, res) => {
    try { 
        const orders = await Order.find().sort({ createdAt: -1 }) || [];
        res.json({ orders }); 
    } catch (err) { 
        res.status(500).json({ orders: [], message: err.message }); 
    }
};

exports.getAllCustomers = async (req, res) => {
    try { 
        const customers = await User.find({ role: 'Customer' }).select('-password').sort({ createdAt: -1 }) || [];
        res.json({ customers }); 
    } catch (err) { 
        res.status(500).json({ customers: [], message: err.message }); 
    }
};

exports.getAllReviews = async (req, res) => {
    try { 
        const orders = await Order.find({ 'review.rating': { $gt: 0 } }).sort({ updatedAt: -1 }) || [];
        res.json({ orders }); 
    } catch (err) { 
        res.status(500).json({ orders: [], message: err.message }); 
    }
};