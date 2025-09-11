const toRad = (x) => (x * Math.PI) / 180;
const toDeg = (x) => (x * 180) / Math.PI;

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δφ = toRad(lat2 - lat1);
  const Δλ = toRad(lon2 - lon1);

  const a =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function getBearing(lat1, lon1, lat2, lon2) {
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const λ1 = toRad(lon1);
  const λ2 = toRad(lon2);

  const y = Math.sin(λ2 - λ1) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(λ2 - λ1);
  let θ = Math.atan2(y, x);

  θ = (toDeg(θ) + 360) % 360;
  return θ;
}

async function getNearestUser(pool, userId) {
  // Get ref User
  const [rows] = await pool.query(
    "SELECT id, latitude, longitude FROM users WHERE id = ?",
    [userId]
  );

  if (rows.length === 0) {
    throw new Error("Utilisateur non trouvé");
  }

  const user = rows[0];

  // Get all users
  const [others] = await pool.query(
    "SELECT id, latitude, longitude FROM users WHERE id != ?",
    [userId]
  );

  if (others.length === 0) {
    throw new Error("Aucun autre utilisateur");
  }

  let nearest = null;
  let minDist = Infinity;

  others.forEach((u) => {
    const dist = getDistance(user.latitude, user.longitude, u.latitude, u.longitude);
    if (dist < minDist) {
      minDist = dist;
      nearest = u;
    }
  });

  return {
    userId: nearest.id,
    distance: minDist,
  };
}

module.exports = {
  getDistance,
  getBearing,
  getNearestUser,
};
