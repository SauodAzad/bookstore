require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Sequelize, DataTypes } = require('sequelize');

const app = express();
app.use(bodyParser.json());

const sequelize = new Sequelize(process.env.DB_NAME || 'bookstore', process.env.DB_USER || 'root', process.env.DB_PASS || 'password', {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  dialect: 'mysql',
  logging: false
});

const User = sequelize.define('User', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING },
  email: { type: DataTypes.STRING, unique: true },
  password: { type: DataTypes.STRING }
}, { timestamps: true });

// Signup
app.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password) return res.status(400).json({error:'email and password required'});
  try {
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name: name||'', email, password: hash });
    const payload = { id: user.id, email: user.email };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'change_this_secret', { expiresIn: '7d' });
    res.status(201).json({ id: user.id, name: user.name, email: user.email, token });
  } catch(err) {
    if (err.name === 'SequelizeUniqueConstraintError') return res.status(409).json({error:'user exists'});
    console.error(err);
    res.status(500).json({error:'internal'});
  }
});

// Login
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email }});
  if (!user) return res.status(401).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'invalid credentials' });
  const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || 'change_this_secret', { expiresIn: '7d' });
  res.json({ id: user.id, name: user.name, email: user.email, token });
});

// Auth middleware
const auth = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({error:'no token'});
  const parts = header.split(' ');
  if (parts.length !== 2) return res.status(401).json({error:'bad token'});
  try {
    const payload = jwt.verify(parts[1], process.env.JWT_SECRET || 'change_this_secret');
    req.user = payload;
    next();
  } catch(e) {
    return res.status(401).json({error:'invalid token'});
  }
};

// Get profile
app.get('/me', auth, async (req, res) => {
  const user = await User.findByPk(req.user.id, { attributes: ['id','name','email','createdAt']});
  if (!user) return res.status(404).json({error:'not found'});
  res.json(user);
});

// Update profile
app.put('/me', auth, async (req, res) => {
  const { name, email } = req.body;
  const user = await User.findByPk(req.user.id);
  if (!user) return res.status(404).json({error:'not found'});
  if (name) user.name = name;
  if (email) user.email = email;
  await user.save();
  res.json({ id: user.id, name: user.name, email: user.email });
});

// Password reset (authenticated)
app.post('/me/reset-password', auth, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!newPassword) return res.status(400).json({error:'newPassword required'});
  const user = await User.findByPk(req.user.id);
  const ok = await bcrypt.compare(oldPassword || '', user.password);
  if (!ok) return res.status(401).json({error:'invalid credentials'});
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({message:'password updated'});
});

const port = process.env.PORT || 3001;
app.listen(port, async ()=> {
  try { await sequelize.authenticate(); await sequelize.sync(); console.log('DB connected'); }
  catch(e) { console.error('DB connect error', e.message); }
  console.log('User service running on', port);
});

module.exports = app;
