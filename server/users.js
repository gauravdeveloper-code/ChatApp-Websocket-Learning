const bcrypt = require("bcrypt");

const users = [];

exports.createUser = async (email, password) => {
  const hashed = await bcrypt.hash(password, 10);
  users.push({ id: Date.now(), email, password: hashed });
};

exports.findUser = (email) => {
  return users.find(u => u.email === email);
};

exports.verifyPassword = async (password, hash) => {
  return bcrypt.compare(password, hash);
};
