const express = require('express');
const router = express.Router();
const userController = require('../controllers/UserController');

// Auth Routes
router.post('/auth/otp', userController.requestOtp);
router.post('/auth/verify', userController.verifyOtp);

// Profile Routes
router.get('/:id', userController.getProfile);
router.patch('/:id', userController.updateProfile);

module.exports = router;
