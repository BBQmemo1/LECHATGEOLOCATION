const path = require("path");
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mysql = require("mysql2/promise");

// env variable
dotenv.config({ path: "./config.env" });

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

const PORT = process.env.PORT || 5000;

app.listen(PORT, () =>
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`)
);
