const express = require('express');
const ownerController = require('../controllers/ownerController');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken, requireRole('STORE_OWNER'));

router.get('/dashboard', ownerController.getOwnerDashboard);

module.exports = router;
