import express from "express";
import { pool } from "./config/database";

const app = express();
app.use(express.json());

// health check
app.get("/", (_, res) => {
  res.json({
    service: "payment-service",
    status: "running",
  });
});

// GET all payments (REAL DB)
app.post("/api/payments", async (req, res) => {
  try {
    const { rental_id, amount, payment_method } = req.body;

    const result = await pool.query(
      `INSERT INTO payments (rental_id, amount, payment_method)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [rental_id, amount, payment_method],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create payment" });
  }
});

// GET payment by id
app.get("/api/payments/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`SELECT * FROM payments WHERE id = $1`, [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Payment not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Error fetching payment" });
  }
});

app.listen(3006, () => {
  console.log("Payment Service Running on Port 3006");
});
