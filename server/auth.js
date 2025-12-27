const express = require("express");
const router = express.Router();

const { createUser, findUser, verifyPassword } = require("./users");
const { generateToken } = require("./jwt");

// ---------------- SIGNUP ----------------
router.post("/signup", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }

  if (findUser(email)) {
    return res.status(400).json({ message: "User already exists" });
  }

  await createUser(email, password);
  res.json({ message: "Signup successful" });
});

// ---------------- LOGIN ----------------
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  console.log("LOGIN BODY:", req.body);

  const user = findUser(email);

  if (!user || !(await verifyPassword(password, user.password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = generateToken({ userId: user.id, email });
  res.json({ token });
});

module.exports = router;
