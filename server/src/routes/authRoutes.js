const express = require('express');
const authController = require('../controllers/authController');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authenticateToken, authController.me);
router.patch(
  '/update-password',
  authenticateToken,
  requireRole('USER', 'STORE_OWNER'),
  authController.updatePassword
);

module.exports = router;
