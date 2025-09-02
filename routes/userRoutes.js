const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// Routes
router.get('/getall', userController.getAllUsers);       // Get all users
router.get('/get/:id', userController.getUserById);      // Get user by ID
router.post('/post', userController.createUser);       // Create new user
router.put('/update/:id', userController.updateUser);    // Update user
router.delete('/delete/:id', userController.deleteUser); // Delete user

module.exports = router;
