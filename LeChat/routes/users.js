const express = require("express");
const { getUsers } = require("../controllers/users");
const router = express.Router();

/*router.get("/", (req, res) => {
  res.send("test");
});*/

router.route("/").get(getUsers);

module.exports = router;
