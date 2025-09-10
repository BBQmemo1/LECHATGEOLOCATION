const geolocService = require("../services/geolocService");
const pool = require("../config/db");

exports.distance = (req, res) => {
  const { lat1, lon1, lat2, lon2 } = req.body;

  if (!lat1 || !lon1 || !lat2 || !lon2) {
    return res.status(400).json({ error: "Coordonnées manquantes" });
  }

  const d = geolocService.getDistance(lat1, lon1, lat2, lon2);
  res.json({ distance_m: d });
};

exports.bearing = (req, res) => {
  const { lat1, lon1, lat2, lon2 } = req.body;

  if (!lat1 || !lon1 || !lat2 || !lon2) {
    return res.status(400).json({ error: "Coordonnées manquantes" });
  }

  const angle = geolocService.getBearing(lat1, lon1, lat2, lon2);
  res.json({ bearing_deg: angle });
};

exports.nearestUser = async (req, res) => {
  const { userId } = req.params;

  try {
    const result = await geolocService.getNearestUser(pool, userId);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
