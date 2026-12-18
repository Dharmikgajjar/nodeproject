const router = require('express').Router();
const c = require('../controllers/authController');
const { protect, customerOnly } = require('../middleware/authMiddleware');

router.post('/register', c.register);
router.post('/login', c.login);
router.get('/profile', protect, customerOnly, c.getProfile);

module.exports = router;
