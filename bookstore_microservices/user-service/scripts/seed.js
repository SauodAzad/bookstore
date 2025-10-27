require('dotenv').config();
const bcrypt = require('bcrypt');
const { Sequelize, DataTypes } = require('sequelize');
(async ()=> {
  const sequelize = new Sequelize(process.env.DB_NAME || 'bookstore', process.env.DB_USER || 'root', process.env.DB_PASS || 'password', {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql'
  });
  const User = sequelize.define('User', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING },
    email: { type: DataTypes.STRING, unique: true },
    password: { type: DataTypes.STRING }
  }, { timestamps: true });
  await sequelize.sync();
  const hash = await bcrypt.hash('password123', 10);
  await User.create({ name: 'Demo User', email: 'demo@example.com', password: hash }).catch(()=>{});
  console.log('seed complete');
  process.exit(0);
})();
