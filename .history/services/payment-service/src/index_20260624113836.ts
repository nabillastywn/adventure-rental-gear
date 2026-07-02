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

app.get("/api/payments", async (_, res) => {
  try {
    const result = await pool.query(`SELECT * FROM payments ORDER BY id DESC`);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch payments" });
  }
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
  } catch (err: any) {
    console.error("PAYMENT ERROR:", err); // 🔥 penting
    res.status(500).json({
      message: "Failed to create payment",
      error: err.message, // 🔥 tampilkan root cause
    });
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

app.patch("/api/payments/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status } = req.body;

    const allowed = ["PENDING", "PAID", "FAILED"];

    if (!allowed.includes(payment_status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const result = await pool.query(
      `
      UPDATE payments
      SET payment_status = $1,
          paid_at = CASE WHEN $1 = 'PAID' THEN NOW() ELSE paid_at END
      WHERE id = $2
        AND payment_status = 'PENDING'
      RETURNING *
      `,
      [payment_status, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Payment not found or already processed",
      });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Failed to update payment" });
  }
});

app.delete("/api/payments/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM payments WHERE id = $1 RETURNING *`,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Payment not found" });
    }

    res.json({
      message: "Payment deleted",
      data: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete payment" });
  }
});

app.listen(3006, () => {
  console.log("Payment Service Running on Port 3006");
});
