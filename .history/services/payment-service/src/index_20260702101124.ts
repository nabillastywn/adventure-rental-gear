import express from "express";
import { pool } from "./config/database";
import axios from "axios";
import { connectRabbitMQ } from "./config/rabbitmq";
import { publishPaymentPaid } from "./publisher/payment.publisher";
import { startRentalCreatedConsumer } from "./consumers/rentalCreatedConsumer";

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
// app.post("/payments", async (req, res) => {
//   try {
//     const { rental_id, amount, payment_method } = req.body;

//     const result = await pool.query(
//       `INSERT INTO payments (rental_id, amount, payment_method)
//        VALUES ($1, $2, $3)
//        RETURNING *`,
//       [rental_id, amount, payment_method],
//     );

//     res.status(201).json(result.rows[0]);
//   } catch (err) {
//     console.error(err);

//     res.status(500).json({
//       message: "Failed to create payment",
//       error: String(err),
//     });
//   }
// });

app.post("/payments", async (req, res) => {
  try {
    const { rental_id, amount } = req.body;

    const result = await pool.query(
      `
      INSERT INTO payments
      (
        rental_id,
        amount,
        payment_status
      )
      VALUES
      (
        $1,
        $2,
        'PENDING'
      )
      RETURNING *
      `,
      [rental_id, amount],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to create payment",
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
  console.log("PATCH PAYMENT");
  console.log("Params:", req.params);
  console.log("Body:", req.body);
  const { id } = req.params;
  const { payment_status } = req.body;

  console.log("========== UPDATE PAYMENT ==========");
  console.log("ID :", id);
  console.log("STATUS :", payment_status);

  const allowed = ["PENDING", "PAID", "FAILED"];

  if (!allowed.includes(payment_status)) {
    return res.status(400).json({
      message: "Invalid status",
    });
  }

  try {
    // Ambil status lama
    const oldPayment = await pool.query(
      `
      SELECT *
      FROM payments
      WHERE id = $1
      `,
      [id],
    );

    console.log("OLD PAYMENT :", oldPayment.rows);

    if (oldPayment.rows.length === 0) {
      return res.status(404).json({
        message: "Payment not found",
      });
    }

    const previousStatus = oldPayment.rows[0].payment_status;

    // Update payment
    const result = await pool.query(
      `
  UPDATE payments
  SET
      payment_status = $1::varchar,
      paid_at = CASE
          WHEN $1::varchar = 'PAID' THEN NOW()
          ELSE NULL
      END
  WHERE id = $2
  RETURNING *
  `,
      [payment_status, id],
    );

    const payment = result.rows[0];

    /**
     * Publish event hanya ketika
     * status berubah menjadi PAID
     */
    if (previousStatus !== "PAID" && payment_status === "PAID") {
      try {
        const rentalResult = await pool.query(
          `
      SELECT
          product_id,
          quantity
      FROM rentals
      WHERE id = $1
      `,
          [payment.rental_id],
        );

        if (rentalResult.rows.length === 0) {
          throw new Error("Rental not found");
        }

        const rental = rentalResult.rows[0];

        // Ambil data rental
        const rentalResult = await pool.query(
          `
  SELECT
      product_id,
      quantity
  FROM rentals
  WHERE id = $1
  `,
          [payment.rental_id],
        );

        if (rentalResult.rows.length === 0) {
          throw new Error("Rental not found");
        }

        const rental = rentalResult.rows[0];

        console.log("Rental Data");
        console.table(rental);

        await publishPaymentPaid({
          rental_id: payment.rental_id,
          product_id: rental.product_id,
          quantity: rental.quantity,
        });
        console.log("✅ PaymentPaid Event Published");
      } catch (err: any) {
        console.error(err);
      }
    }

    return res.json(payment);
  } catch (err: any) {
    console.error("===== UPDATE PAYMENT ERROR =====");
    console.error(err);

    if (err.message) console.error("Message :", err.message);
    if (err.detail) console.error("Detail :", err.detail);
    if (err.code) console.error("Code :", err.code);
    if (err.stack) console.error(err.stack);

    return res.status(500).json({
      message: err.message,
      code: err.code,
      detail: err.detail,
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
  .then(async () => {
    await startRentalCreatedConsumer();

    app.listen(3006, () => {
      console.log("Payment Service Running");
    });
  })
  .catch(console.error);
