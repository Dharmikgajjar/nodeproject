const router = require('express').Router();
const c = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/login', c.login);
router.get('/profile', protect, adminOnly, c.getProfile);

module.exports = router;
