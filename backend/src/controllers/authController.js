const User = require('../models/User');
const { generateToken } = require('../services/jwtService');
const { text, fail } = require('../services/validation');
const emailValue = value => { const email = text(value,'Email').toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400,'Некорректный формат email'); return email; };
const session = user => ({token: generateToken(user.id,user.role), user: {id:user.id,username:user.username,email:user.email,role:user.role}});
const registerUser = async (req,res) => {
  const username = text(req.body.username,'Имя пользователя',30);
  if (username.length < 3) fail(400,'Имя должно быть минимум 3 символа');
  const email = emailValue(req.body.email), password = req.body.password;
  if (typeof password !== 'string' || password.length < 6 || Buffer.byteLength(password) > 72) fail(400,'Пароль: минимум 6 символов, максимум 72 байта');
  if (req.body.role !== undefined && req.body.role !== 'student') fail(400,'Регистрация доступна только студентам');
  if (await User.findOne({where:{email}})) fail(400,'Пользователь с таким email уже существует');
  const user = await User.create({username,email,password,role:'student'});
  res.status(201).json(session(user));
};
const loginUser = async (req,res) => {
  const email = emailValue(req.body.email), password = req.body.password;
  if (typeof password !== 'string' || !password || Buffer.byteLength(password) > 72) fail(400,'Некорректный пароль');
  const user = await User.findOne({where:{email}});
  if (!user || !(await user.comparePassword(password))) fail(401,'Неверный email или пароль');
  res.json(session(user));
};
const getMe = (req,res) => res.json({user:req.user});
module.exports = { registerUser, loginUser, getMe };
