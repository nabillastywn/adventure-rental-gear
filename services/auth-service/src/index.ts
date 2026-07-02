import express from "express";
import cors from "cors";
import { pool } from "./config/database";
import jwt from "jsonwebtoken";
import { verifyToken } from "./middleware/authMiddleware";
import bcrypt from "bcrypt";

const SECRET_KEY = "adventure-secret";
const app = express();

app.use(express.json());

app.use(cors());

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "auth-service",
    version: "JWT-V2",
  });
});

app.get("/profile", verifyToken, (req: any, res) => {
  res.json({
    user: req.user,
  });
});

app.post("/register", async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      message: "Username and password are required",
    });
  }

  try {
    // 1. CHECK DUPLICATE USER
    const existing = await pool.query(
      "SELECT id FROM users WHERE username = $1",
      [username],
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        message: "Username already exists",
      });
    }

    // 2. HASH PASSWORD
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. INSERT USER
    const result = await pool.query(
      `
      INSERT INTO users (username, password, role)
      VALUES ($1, $2, COALESCE($3, 'CUSTOMER'))
      RETURNING id, username, role
      `,
      [username, hashedPassword, role],
    );

    res.status(201).json({
      message: "User registered successfully",
      user: result.rows[0],
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Register failed",
    });
  }
});

app.post("/login", async (req, res) => {
  console.log("BODY:", req.body);
  const { username, password } = req.body;

  try {
    const result = await pool.query("SELECT * FROM users WHERE username = $1", [
      username,
    ]);

    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return res.status(401).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        role: user.role,
      },
      SECRET_KEY,
      { expiresIn: "1h" },
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({
      message: "Login failed",
      error: err,
    });
  }
});

app.listen(3001, () => {
  console.log("Auth Service Running on Port 3001");
});
