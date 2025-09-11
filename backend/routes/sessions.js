const express = require("express");
const auth = require("../middleware/auth");
const { listPublic, getByCode, createSession, join, leave, getState, tagPlayer } = require("../controllers/sessions");

const router = express.Router();

// Voir le lobby public (pas besoin d'être logué)
router.get("/sessions", listPublic);

// Détails par code (tu peux enlever auth si tu veux 100% public)
router.get("/sessions/:code", getByCode);

// Créer / Rejoindre / Quitter (auth requis : JWT ou X-User-Id)
router.post("/sessions", createSession);
router.post("/sessions/:code/join", join);
router.delete("/sessions/:code/leave", leave);

// État du jeu (qui est le chat)
router.get("/sessions/:code/state", getState);
// Le chat “tague” quelqu'un → transfert du rôle
router.post("/sessions/:code/tag", tagPlayer);

module.exports = router;
