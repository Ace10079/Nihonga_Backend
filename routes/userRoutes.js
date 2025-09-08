const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.get('/getall', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.post('/post', userController.createUser);       // Sign up
router.post('/login', userController.loginUser);       // Login
router.put('/update/:id', userController.updateUser);
router.delete('/delete/:id', userController.deleteUser);

module.exports = router;
