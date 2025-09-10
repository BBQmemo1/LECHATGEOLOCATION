const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const pool = global.db;

// inscription
const register = async (req, res) => {
  let connection;
  try {
    console.log("body ok", req.body);

    //champ obligatoire
    const { username, password, email } = req.body;
    if (!username || !password || !email) {
      return res.status(400).json({
        error: "champ vide ou erreur",
      });
    }

    connection = await pool.getConnection();

    // AJOUTER : Vérifier si l'utilisateur existe déjà
    const [existingUsers] = await connection.execute(
      "SELECT id FROM users WHERE email = ? OR username = ?",
      [email, username]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({
        error: "Utilisateur déjà existant",
      });
    }

    // AJOUTER : Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // AJOUTER : Insérer l'utilisateur
    const [result] = await connection.execute(
      "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
      [username, email, hashedPassword]
    );

    // AJOUTER : Générer le token
    const token = jwt.sign(
      { id: result.insertId },
      process.env.JWT_SECRET || "votre_secret_key",
      { expiresIn: "30d" }
    );

    res.status(201).json({
      success: true,
      message: "Utilisateur créé",
      token,
      user: {
        id: result.insertId,
        username,
        email,
      },
    });
  } catch (error) {
    console.error("Erreur:", error);
    res.status(500).json({
      success: false,
      message: "erreur",
    });
  } finally {
    if (connection) connection.release(); //
  }
};

//connexion

const login = async (req, res) => {};

module.exports = {
  register,
  login,
};
