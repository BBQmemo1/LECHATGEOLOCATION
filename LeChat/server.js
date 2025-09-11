const path = require("path");
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mysql = require("mysql2/promise");

// env variable
dotenv.config({ path: "./config.env" });

const app = express();

app.use(express.json());
app.use(cors());

//config db
const pool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSW,
  database: process.env.MYSQL_DDB,
});

global.db = pool;

pool
  .getConnection()
  .then((connection) => {
    console.log("ddb connected");
    connection.release();
  })
  .catch((err) => {
    console.error("erreur", err.message);
  });

const app = express();

// Body parser
app.use(express.json());

// Enable cors
app.use(cors());

// Routes
app.use("/api", require("./routes/users"));
app.use("/api", require("./routes/auth"));
app.use("/api", require("./routes/geoloc"));

// Route de test
app.get("/api", (req, res) => {
  res.json({
    message: "API fonctionnelle !",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

const PORT = process.env.PORT || 5002;

app.listen(PORT, () =>
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`)
);
