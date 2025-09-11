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
      "SELECT id FROM user WHERE email = ? OR username = ?",
      [email, username]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({
        error: " user existant",
      });
    }

    // AJOUTER : Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // AJOUTER : Insérer l'utilisateur
    const [result] = await connection.execute(
      "INSERT INTO user (username, email, password) VALUES (?, ?, ?)",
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
      message: "user créé",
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

const login = async (req, res) => {
  let connection;
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "email et mdp requis",
      });
    }

    connection = await pool.getConnection();

    const [users] = await connection.execute(
      "SELECT * FROM user WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        error: "id invalid",
      });
    }

    const user = users[0];

    // Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        error: "id invalid",
      });
    }

    // Générer le token
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET || "votre_secret_key",
      { expiresIn: "30d" }
    );

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Erreur login:", error);
    res.status(500).json({
      success: false,
      message: "erreur",
    });
  } finally {
    if (connection) connection.release();
  }
};

// all users
const getAllUsers = async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();

    // Récupérer tous les utilisateurs
    const [users] = await connection.execute(
      "SELECT id, username, email, created_at FROM user ORDER BY created_at DESC"
    );

    res.status(200).json({
      success: true,
      message: "user recup",
      count: users.length,
      users: users,
    });
  } catch (error) {
    console.error("Erreur getAllUsers:", error);
    res.status(500).json({
      success: false,
      message: "erreur",
    });
  } finally {
    if (connection) connection.release();
  }
};

module.exports = {
  register,
  login,
  getAllUsers,
};
