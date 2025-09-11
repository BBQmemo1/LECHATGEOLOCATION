const express = require("express");
const {
  getAuth,
  register,
  login,
  getAllUsers,
} = require("../controllers/auth");

const router = express.Router();

// routes
//incsription
router.post("/register", register);
//connexion
router.post("/login", login);
//alluser
router.get("/all", getAllUsers);

module.exports = router;
