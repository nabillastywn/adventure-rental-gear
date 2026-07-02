import express, { Request, Response } from "express";
import { pool } from "./config/database";
import axios from "axios";
import { connectRabbitMQ } from "./config/rabbitmq";
import { startPaymentConsumer } from "./consumers/paymentPaidConsumer";
import { publishRentalCreated } from "./publishers/rentalPublisher";
import { publishRentalReturned } from "./publishers/rentalReturnedPublisher";

const app = express();
app.use(express.json());

const PAYMENT_SERVICE_URL = "http://payment-service:3006";

// ========================
// HEALTH CHECK
// ========================
app.get("/", (_: Request, res: Response) => {
  res.json({
    service: "rental-service",
    status: "running",
  });
});

// ========================
// GET ALL RENTALS
// ========================
app.get("/rentals", async (_: Request, res: Response) => {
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
      ORDER BY r.id DESC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to get rentals" });
  }
});

app.get("/rentals/check/:userId/:productId", async (req, res) => {
  try {
    const { userId, productId } = req.params;

    const result = await pool.query(
      `
      SELECT *
      FROM rentals
      WHERE user_id = $1
      AND product_id = $2
      AND status = 'ACTIVE'
      LIMIT 1
      `,
      [userId, productId],
    );

    res.json({
      rented: result.rows.length > 0,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to check rental",
    });
  }
});

// ========================
// CREATE RENTAL + AUTO PAYMENT
// ========================
app.post("/rentals", async (req: Request, res: Response) => {
  const { user_id, product_id, start_date, end_date, total_price } = req.body;

  try {
    // 1. INSERT RENTAL
    const result = await pool.query(
      `
      INSERT INTO rentals (
        user_id,
        product_id,
        start_date,
        end_date,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, $5, 'PENDING')
      RETURNING *
      `,
      [user_id, product_id, start_date, end_date, total_price],
    );

    const rental = result.rows[0];

    await publishRentalCreated({
      rental_id: rental.id,
      user_id: rental.user_id,
      product_id: rental.product_id,
    });

    // 2. CALL PAYMENT SERVICE (MICROSERVICE COMMUNICATION)
    try {
      await axios.post(`${PAYMENT_SERVICE_URL}/payments`, {
        rental_id: rental.id,
        amount: rental.total_price,
        payment_method: "cash",
      });
    } catch (paymentError: any) {
      console.error("Payment service error:", paymentError.message);
    }

    // 3. RESPONSE
    res.status(201).json(rental);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({
      message: "Internal Server Error",
      error: String(err),
    });
  }
});

// ========================
// GET RENTAL BY ID
// ========================
app.get("/rentals/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`SELECT * FROM rentals WHERE id = $1`, [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Rental not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching rental" });
  }
});

// ========================
// UPDATE STATUS
// ========================
app.put("/rentals/:id/status", async (req: Request, res: Response) => {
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

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Rental not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed" });
  }
});

app.put("/rentals/:id/return", async (req: Request, res: Response) => {
  console.log("========== RETURN ENDPOINT ==========");
  console.log("Time:", new Date().toISOString());
  console.log("Rental:", req.params.id);
  try {
    const { id } = req.params;

    // Ambil data rental
    const rentalResult = await pool.query(
      `
      SELECT *
      FROM rentals
      WHERE id = $1
      `,
      [id],
    );

    if (rentalResult.rows.length === 0) {
      return res.status(404).json({
        message: "Rental not found",
      });
    }

    const rental = rentalResult.rows[0];

    if (rental.status === "RETURNED") {
      return res.status(400).json({
        message: "Rental already returned",
      });
    }

    // Update status
    const updateResult = await pool.query(
      `
      UPDATE rentals
      SET status='RETURNED'
      WHERE id=$1
      RETURNING *
      `,
      [id],
    );

    console.log("Publish rental.returned...");

    // Publish Event
    await publishRentalReturned({
      rental_id: rental.id,
      user_id: rental.user_id,
      product_id: rental.product_id,
    });

    res.json(updateResult.rows[0]);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// ========================
// DELETE RENTAL
// ========================
app.delete("/rentals/:id", async (req: Request, res: Response) => {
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

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Rental not found" });
    }

    res.json({
      message: "Rental deleted",
      data: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Delete failed" });
  }
});

app.get("/rentals/check/:userId/:productId", async (req, res) => {
  try {
    const { userId, productId } = req.params;

    const result = await pool.query(
      `
      SELECT *
      FROM rentals
      WHERE user_id = $1
      AND product_id = $2
      AND status = 'ACTIVE'
      LIMIT 1
      `,
      [userId, productId],
    );

    res.json({
      rented: result.rows.length > 0,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to check rental",
    });
  }
});

// ========================
// START SERVER
// ========================
connectRabbitMQ()
  .then(async () => {
    await startPaymentConsumer();

    app.listen(3005, () => {
      console.log("Rental Service Running on Port 3005");
    });
  })
  .catch(console.error);
