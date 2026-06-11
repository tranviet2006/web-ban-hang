const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const shopController = require('../controllers/shopController');
const adminController = require('../controllers/adminController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/products', shopController.getProducts);
router.get('/categories', shopController.getCategories);

router.post('/checkout', verifyToken, shopController.checkout);
router.get('/orders', verifyToken, shopController.trackOrders);
router.post('/reviews', verifyToken, shopController.addReview);

router.get('/admin/stats', verifyToken, isAdmin, adminController.getStats);
router.post('/admin/product', verifyToken, isAdmin, adminController.addProduct);
router.delete('/admin/product/:id', verifyToken, isAdmin, adminController.deleteProduct);
router.post('/admin/category', verifyToken, isAdmin, adminController.addCategory);
router.delete('/admin/category/:id', verifyToken, isAdmin, adminController.deleteCategory);
router.get('/admin/orders', verifyToken, isAdmin, adminController.getAllOrders);
router.put('/admin/order-status', verifyToken, isAdmin, adminController.updateOrderStatus);
router.get('/admin/customers', verifyToken, isAdmin, adminController.getAllCustomers);
router.get('/admin/reviews', verifyToken, isAdmin, adminController.getAllReviews);

module.exports = router;