const express = require("express");
const router = express.Router();
const geolocController = require("../controllers/geolocController");

router.post("/geoloc/distance", geolocController.distance);
router.post("/geoloc/bearing", geolocController.bearing);
router.get("/geoloc/nearest/:userId", geolocController.nearestUser);

module.exports = router;
