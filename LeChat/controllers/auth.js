const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// inscription
const register = async (req, res) => {
  try {
    //champ obligatoire
    const { username, password, email } = req.body;
    if (!username || !password || !email) {
      return res.status(400).json({
        success: false,
        message: "champ obligatoire",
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

//logout
