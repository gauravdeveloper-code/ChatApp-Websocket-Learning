const jwt = require("jsonwebtoken");
const SECRET = "SUPER_SECRET_KEY";

exports.generateToken = (payload) => {
  return jwt.sign(payload, SECRET, { expiresIn: "1h" });
};

exports.verifyToken = (token) => {
  return jwt.verify(token, SECRET);
};
