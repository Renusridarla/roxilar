const express = require('express');
const storeController = require('../controllers/storeController');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', requireRole('USER', 'ADMIN'), storeController.listStores);
router.post('/:storeId/rate', requireRole('USER'), storeController.rateStore);

module.exports = router;
