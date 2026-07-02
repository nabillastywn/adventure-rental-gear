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

app.listen(3005, () => {
  console.log("Rental Service Running on Port 3005");
});
