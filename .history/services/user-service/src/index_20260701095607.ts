import express from "express";
import { Pool } from "pg";

const app = express();

app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

app.get("/", (_, res) => {
  res.json({
    service: "user-service",
    status: "running",
  });
});

// GET ALL
app.get("/users", async (_, res) => {
  try {
    const result = await pool.query(
      "SELECT id, username AS name, role FROM users ORDER BY id",
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json(err);
  }
});

// GET BY ID
app.get("/users/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, username AS name, role FROM users WHERE id=$1",
      [req.params.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json(err);
  }
});

// CREATE
app.post("/users", async (req, res) => {
  const { username, password, role } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO users(username,password,role)
       VALUES($1,$2,$3)
       RETURNING id,username AS name,role`,
      [username, password, role],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json(err);
  }
});

// UPDATE
app.put("/users/:id", async (req, res) => {
  const { username, role } = req.body;

  try {
    const result = await pool.query(
      `UPDATE users
       SET username=$1,
           role=$2
       WHERE id=$3
       RETURNING id,username AS name,role`,
      [username, role, req.params.id],
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json(err);
  }
});

// DELETE
app.delete("/users/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM users WHERE id=$1", [req.params.id]);

    res.json({
      message: "User deleted",
    });
  } catch (err) {
    res.status(500).json(err);
  }
});

app.listen(3002, () => {
  console.log("User Service Running on Port 3002");
});
