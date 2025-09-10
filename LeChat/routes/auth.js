const express = require("express");
const { getAuth, register, login } = require("../controllers/auth");

const router = express.Router();

// routes
//incsription
router.post("/register", register);
//connexion
router.post("/login", login);

module.exports = router;
