import express from "express";
import { pool } from "./config/database";

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "rental-service",
    status: "running",
  });
});

app.get("/rentals", async (_, res) => {
  try {
    const result = await pool.query(`
      SELECT
        r.id,
        u.username,
        p.name AS product_name,
        r.start_date,
        r.end_date,
        r.total_price,
        r.status
      FROM rentals r
      JOIN users u ON u.id = r.user_id
      JOIN products p ON p.id = r.product_id
      ORDER BY r.id
    `);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.post("/rentals", async (req, res) => {
  const { user_id, product_id, start_date, end_date, total_price } = req.body;

  try {
    const result = await pool.query(
      `
      INSERT INTO rentals (
        user_id,
        product_id,
        start_date,
        end_date,
        total_price
      )
      VALUES ($1,$2,$3,$4,$5)
      RETURNING *
      `,
      [user_id, product_id, start_date, end_date, total_price],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Internal Server Error",
      error: err,
    });
  }
});

app.get("/rentals/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query("SELECT * FROM rentals WHERE id = $1", [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Rental not found",
      });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.put("/rentals/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await pool.query(
      `
      UPDATE rentals
      SET status = $1
      WHERE id = $2
      RETURNING *
      `,
      [status, id],
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.delete("/rentals/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      DELETE FROM rentals
      WHERE id = $1
      RETURNING *
      `,
      [id],
    );

    res.json({
      message: "Rental deleted",
      data: result.rows[0],
    });
  } catch (err) {
    res.status(500).json(err);
  }
});

app.listen(3005, () => {
  console.log("Rental Service Running on Port 3005");
});
