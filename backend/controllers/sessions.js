const pool = global.db;

const gameState = new Map(); 


// code à 4 chiffres (int)
function genCode() {
  return Math.floor(1000 + Math.random() * 9000);
}

// GET /api/sessions : lobby public
async function listPublic(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT s.id, s.roomname, s.code, s.is_public, s.owner_user_id, s.created_at,
             (SELECT COUNT(*) FROM SessionPlayer sp WHERE sp.session_id = s.id) AS count
      FROM \`Session\` s
      WHERE s.is_public = 1
      ORDER BY s.created_at DESC
    `);
    res.json({ sessions: rows });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "failed to list sessions" });
  }
}

// GET /api/sessions/:code : détail d’une session (pas besoin d’être logué)
async function getByCode(req, res) {
  try {
    const code = Number(req.params.code);
    const [sRows] = await pool.query("SELECT * FROM `Session` WHERE code = ?", [code]);
    if (!sRows.length) return res.status(404).json({ error: "session not found" });
    const s = sRows[0];

    const [pRows] = await pool.query(
      "SELECT user_id AS id, joined_at FROM `SessionPlayer` WHERE session_id = ? ORDER BY joined_at ASC",
      [s.id]
    );

    res.json({
      id: s.id, roomname: s.roomname, code: s.code, isPublic: !!s.is_public,
      ownerUserId: s.owner_user_id, createdAt: s.created_at, players: pRows
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "failed to get session" });
  }
}

// POST /api/sessions : créer (publique/privée) + joindre le créateur
async function createSession(req, res) {
  try {
    const userId = req.userId; // vient du middleware
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { roomname, isPublic } = req.body || {};
    let name = (roomname || "").trim();

    // Générer code unique
    let code = null;
    for (let i = 0; i < 12; i++) {
      const c = genCode();
      const [ex] = await pool.query("SELECT id FROM `Session` WHERE code = ?", [c]);
      if (!ex.length) { code = c; break; }
    }
    if (!code) return res.status(500).json({ error: "failed to generate code" });

    if (!name) name = `room-${code}`;
    else {
      // roomname est UNIQUE → renvoie 409 si déjà pris
      const [exists] = await pool.query("SELECT id FROM `Session` WHERE roomname = ?", [name]);
      if (exists.length) return res.status(409).json({ error: "roomname already used" });
    }

    // Créer la session
    const [ins] = await pool.query(
      "INSERT INTO `Session` (roomname, code, owner_user_id, is_public) VALUES (?, ?, ?, ?)",
      [name, code, userId, isPublic ? 1 : 0]
    );
    const sessionId = ins.insertId;

    // Joindre le créateur (⚠ joined_at non-null → on met NOW())
    await pool.query(
      "INSERT INTO `SessionPlayer` (session_id, user_id, joined_at) VALUES (?, ?, NOW())",
      [sessionId, userId]
    );

    // ✅ ICI (et seulement ici) on initialise le "chat" en mémoire
    const now = new Date().toISOString();
    gameState.set(sessionId, { itUserId: userId, startedAt: now, lastTagAt: null });

    res.status(201).json({
      id: sessionId, roomname: name, code, isPublic: !!isPublic, ownerUserId: userId,
      players: [{ id: userId }]
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "failed to create session" });
  }
}


// POST /api/sessions/:code/join : rejoindre
async function join(req, res) {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const code = Number(req.params.code);
    const [sRows] = await pool.query("SELECT * FROM `Session` WHERE code = ?", [code]);
    if (!sRows.length) return res.status(404).json({ error: "session not found" });
    const s = sRows[0];

    // Limite (ex: 20 joueurs)
    const [[{ c }]] = await pool.query(
      "SELECT COUNT(*) AS c FROM `SessionPlayer` WHERE session_id = ?",
      [s.id]
    );
    if (c >= 20) return res.status(409).json({ error: "session is full" });

    // joined_at obligatoire, éviter le doublon (clé unique session_id+user_id)
    await pool.query(`
      INSERT INTO \`SessionPlayer\` (session_id, user_id, joined_at)
      VALUES (?, ?, NOW())
      ON DUPLICATE KEY UPDATE joined_at = joined_at
    `, [s.id, userId]);

    const [pRows] = await pool.query(
      "SELECT user_id AS id, joined_at FROM `SessionPlayer` WHERE session_id = ? ORDER BY joined_at ASC",
      [s.id]
    );

    res.json({
      id: s.id, roomname: s.roomname, code: s.code, isPublic: !!s.is_public,
      ownerUserId: s.owner_user_id, createdAt: s.created_at, players: pRows
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "failed to join" });
  }
}

// DELETE /api/sessions/:code/leave : quitter
async function leave(req, res) {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const code = Number(req.params.code);
    const [sRows] = await pool.query("SELECT * FROM `Session` WHERE code = ?", [code]);
    if (!sRows.length) return res.status(404).json({ error: "session not found" });
    const s = sRows[0];

    // Retirer le joueur
    await pool.query(
      "DELETE FROM `SessionPlayer` WHERE session_id = ? AND user_id = ?",
      [s.id, userId]
    );

    // Reste-t-il des joueurs ?
    const [remain] = await pool.query(
      "SELECT user_id AS id, joined_at FROM `SessionPlayer` WHERE session_id = ? ORDER BY joined_at ASC",
      [s.id]
    );

    // === AJOUT : si un jeu est en cours et que le partant était le "chat" ===
    const st = gameState.get(s.id);
    if (st && st.itUserId === userId) {
      if (!remain.length) {
        // plus personne : on enlève l'état mémoire
        gameState.delete(s.id);
      } else {
        // transférer le rôle de "chat" au plus ancien restant
        st.itUserId = remain[0].id;
        st.lastTagAt = new Date().toISOString();
        gameState.set(s.id, st);
      }
    }
    // === FIN AJOUT ===

    if (!remain.length) {
      // === AJOUT : nettoyer aussi l'état mémoire si la session est supprimée ===
      gameState.delete(s.id);
      // FK ON DELETE RESTRICT → SessionPlayer déjà vide : OK pour supprimer la session
      await pool.query("DELETE FROM `Session` WHERE id = ?", [s.id]);
      return res.json({ ok: true, deleted: true });
    }

    // Si l’owner est parti → transférer au plus ancien
    if (s.owner_user_id === userId) {
      const newOwner = remain[0].id;
      await pool.query("UPDATE `Session` SET owner_user_id = ? WHERE id = ?", [newOwner, s.id]);
    }

    const [[sNew]] = await pool.query("SELECT * FROM `Session` WHERE id = ?", [s.id]);
    res.json({
      id: sNew.id,
      roomname: sNew.roomname,
      code: sNew.code,
      isPublic: !!sNew.is_public,
      ownerUserId: sNew.owner_user_id,
      createdAt: sNew.created_at
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "failed to leave" });
  }
}

async function getSessionByCode(code) {
  const [rows] = await global.db.query("SELECT * FROM `Session` WHERE code = ?", [Number(code)]);
  return rows[0] || null;
}
async function getPlayers(sessionId) {
  const [rows] = await global.db.query(
    "SELECT user_id AS id, joined_at FROM `SessionPlayer` WHERE session_id = ? ORDER BY joined_at ASC",
    [sessionId]
  );
  return rows;
}

async function getState(req, res) {
  try {
    const s = await getSessionByCode(req.params.code);
    if (!s) return res.status(404).json({ error: "session not found" });

    const players = await getPlayers(s.id);
    const st = gameState.get(s.id) || null;

    return res.json({
      sessionId: s.id,
      code: s.code,
      roomname: s.roomname,
      itUserId: st ? st.itUserId : null,
      startedAt: st ? st.startedAt : null,
      lastTagAt: st ? st.lastTagAt : null,
      players
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "failed to get state" });
  }
}

async function tagPlayer(req, res) {
  try {
    const userId = req.userId; // qui appelle
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { targetUserId } = req.body || {};
    if (!targetUserId) return res.status(400).json({ error: "targetUserId required" });

    const s = await getSessionByCode(req.params.code);
    if (!s) return res.status(404).json({ error: "session not found" });

    const st = gameState.get(s.id);
    if (!st) return res.status(409).json({ error: "game not started" });

    if (st.itUserId !== userId)
      return res.status(403).json({ error: "only current it can tag" });

    if (Number(targetUserId) === userId)
      return res.status(400).json({ error: "cannot tag yourself" });

    // Vérifier que la cible est bien dans la session
    const [inSess] = await pool.query(
      "SELECT 1 FROM `SessionPlayer` WHERE session_id = ? AND user_id = ?",
      [s.id, Number(targetUserId)]
    );
    if (!inSess.length) return res.status(404).json({ error: "target not in session" });

    // Transfert du rôle
    st.itUserId = Number(targetUserId);
    st.lastTagAt = new Date().toISOString();
    gameState.set(s.id, st);

    return res.json({ sessionId: s.id, code: s.code, itUserId: st.itUserId, lastTagAt: st.lastTagAt });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "failed to tag" });
  }
}

module.exports = { listPublic, getByCode, createSession, join, leave, getState, tagPlayer };

