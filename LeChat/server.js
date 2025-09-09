const path = require("path");
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

// env variable
dotenv.config({ path: "./config.env" });

const app = express();

// Body parser
app.use(express.json());

// Enable cors
app.use(cors());

// Routes
app.use("/api", require("./routes/users"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () =>
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`)
);
