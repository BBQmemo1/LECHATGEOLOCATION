const express = require("express");
const { register, login } = require("../controllers/auth");

const router = express.Router();

// route

//incsription
router.route("/register").post(register);
//connexion
router.route("/login").post(login);

//deco

module.exports = router;
