import express from "express";
import { pool } from "./config/database";
import axios from "axios";
import { connectRabbitMQ } from "./config/rabbitmq";
import { publishPaymentPaid } from "./publisher/payment.publisher";

const app = express();
app.use(express.json());

// health check
app.get("/", (_, res) => {
  res.json({
    service: "payment-service",
    status: "running",
  });
});

app.get("/payments", async (_, res) => {
  try {
    const result = await pool.query(`SELECT * FROM payments ORDER BY id DESC`);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch payments" });
  }
});

// GET all payments (REAL DB)
app.post("/payments", async (req, res) => {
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

    res.status(500).json({
      message: "Failed to create payment",
      error: String(err),
    });
  }
});

// GET payment by id
app.get("/payments/:id", async (req, res) => {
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
    console.error(err);
    res.status(500).json({
      message: "Internal server error",
      error: String(err),
    });
  }
});

app.patch("/payments/:id/status", async (req, res) => {
  const { id } = req.params;
  const { payment_status } = req.body;

  const allowed = ["PENDING", "PAID", "FAILED"];

  if (!allowed.includes(payment_status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  try {
    const result = await pool.query(
      `
    UPDATE payments
    SET payment_status = $1,
        paid_at = CASE
                    WHEN $1::varchar = 'PAID'
                    THEN NOW()
                    ELSE paid_at
                  END
    WHERE id = $2
    RETURNING *
    `,
      [payment_status, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Payment not found or already processed",
      });
    }

    const payment = result.rows[0];

    // 🔥 CALL RENTAL SERVICE JIKA PAID
    if (payment_status === "PAID") {
      try {
        await publishPaymentPaid({
          payment_id: payment.id,
          rental_id: payment.rental_id,
          payment_status: payment.payment_status,
        });
        // // Update rental
        // await axios.put(
        //   `http://rental-service:3005/api/rentals/${payment.rental_id}/status`,
        //   {
        //     status: "ACTIVE",
        //   },
        // );

        // // Create notification
        // await axios.post(`http://notification-service:3007/api/notifications`, {
        //   user_id: 1,
        //   title: "Payment Success",
        //   message: `Payment untuk rental ${payment.rental_id} berhasil`,
        // });
      } catch (err: any) {
        console.error("Integration Error:", err.message);
      }
    }

    res.json(payment);
  } catch (err) {
    console.error("UPDATE PAYMENT ERROR:", err);

    res.status(500).json({
      message: "Update payment failed",
      error: String(err),
    });
  }
});

app.delete("/payments/:id", async (req, res) => {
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

connectRabbitMQ()
  .then(() => {
    app.listen(3006, () => {
      console.log("Payment Service Running on Port 3006");
    });
  })
  .catch(console.error);
