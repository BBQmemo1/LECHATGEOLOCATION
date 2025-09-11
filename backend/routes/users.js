const express = require("express");
const { getUsers } = require("../controllers/users");
const router = express.Router();

router.route("/user").get(getUsers);

module.exports = router;
