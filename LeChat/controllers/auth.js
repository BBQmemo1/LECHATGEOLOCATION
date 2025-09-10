const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const pool = global.db;

// inscription
const register = async (req, res) => {
  try {
    console.log("body ok", req.body);
    //champ obligatoire
    const { username, password, email } = req.body;
    if (!username || !password || !email) {
      return res.status(400).json({
        error: "champ vide ou erreur",
      });
    }

    const connection = await pool.getConnection();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "erreur",
    });
  }
};

//connexion

const login = async (req, res) => {};

module.exports = {
  register,
  login,
};
