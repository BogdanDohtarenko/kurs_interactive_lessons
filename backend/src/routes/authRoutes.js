const router = require('express').Router();
const {protect, optionalAuth, authorize} = require('../middlewares/authMiddleware');
const wrap = require('../middlewares/asyncRoute');
const c = require('../controllers/authController');
const manage = [protect, authorize('teacher','admin')];
router.post('/register', wrap(c.registerUser));
router.post('/login', wrap(c.loginUser));
router.get('/me', protect, wrap(c.getMe));
module.exports = router;
