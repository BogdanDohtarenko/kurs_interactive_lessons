const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { uuid } = require('../services/validation');
const protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  let decoded;
  try { if (!header.startsWith('Bearer ')) throw Error(); decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET, { algorithms: ['HS256'] }); uuid(decoded.id); }
  catch { return res.status(401).json({ message: 'Не авторизован, неверный или истекший токен' }); }
  try {
    const user = await User.findByPk(decoded.id, { attributes: ['id','username','email','role'] });
    if (!user) return res.status(401).json({ message: 'Пользователь не найден' });
    req.user = user.toJSON(); next();
  } catch (e) { next(e); }
};
const optionalAuth = (req,res,next) => req.headers.authorization ? protect(req,res,next) : next();
const authorize = (...roles) => (req,res,next) => roles.includes(req.user?.role) ? next() : res.status(403).json({message:'Доступ запрещен'});
module.exports = { protect, optionalAuth, authorize };
