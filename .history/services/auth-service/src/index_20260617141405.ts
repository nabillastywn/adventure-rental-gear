import express from "express";
import jwt from "jsonwebtoken";
import { verifyToken } from "./middleware/authMiddleware";
import bcrypt from "bcrypt";

const app = express();
const SECRET_KEY = "adventure-secret";

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "auth-service",
    version: "JWT-V2",
  });
});

app.get("/profile", verifyToken, (_, res) => {
  res.json({
    username: "admin",
    role: "administrator",
  });
});

app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query("INSERT INTO users (username, password) VALUES ($1, $2)", [
      username,
      hashedPassword,
    ]);

    res.json({
      message: "User registered successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: "Register failed",
      error: err,
    });
  }
});

app.post("/login", (_, res) => {
  const token = jwt.sign(
    {
      username: "admin",
    },
    SECRET_KEY,
    {
      expiresIn: "1h",
    },
  );

  res.json({
    token,
  });
});

app.listen(3001, () => {
  console.log("Auth Service Running on Port 3001");
});
