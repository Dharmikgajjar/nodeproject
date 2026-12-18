const router = require('express').Router();
const c = require('../controllers/cartController');
const { protect, customerOnly } = require('../middleware/authMiddleware');

router.use(protect, customerOnly);

router.get('/', c.getCart);
router.post('/items', c.addItem);
router.patch('/items/:itemId', c.updateItem);
router.delete('/items/:itemId', c.removeItem);
router.delete('/', c.clearCart);

module.exports = router;
