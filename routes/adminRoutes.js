const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

router.get('/getall', adminController.getAllAdmins);
router.post('/post', adminController.createAdmin);
router.delete('/delete/:id', adminController.deleteAdmin);

module.exports = router;
