const express = require('express');
const router = express.Router();
const landingController = require('../controllers/landingController');

router.get('/', landingController.getLanding);
router.post('/collections', landingController.updateCollections);
router.post('/bestsellers', landingController.updateBestSellers);

module.exports = router;
