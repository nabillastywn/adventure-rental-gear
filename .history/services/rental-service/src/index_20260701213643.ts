import express, { Request, Response } from "express";
import { pool } from "./config/database";
import { connectRabbitMQ } from "./config/rabbitmq";
import { startPaymentConsumer } from "./consumers/paymentPaidConsumer";
import { publishRentalCreated } from "./publishers/rentalPublisher";
import { publishRentalReturned } from "./publishers/rentalReturnedPublisher";
import axios from "axios";

const PRODUCT_SERVICE_URL = "http://product-service:3003";
const PAYMENT_SERVICE_URL = "http://payment-service:3006";

const app = express();
app.use(express.json());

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

// ========================
// CHECK ACTIVE RENTAL
// ========================
app.get(
  "/rentals/check/:userId/:productId",
  async (req: Request, res: Response) => {
    try {
      const { userId, productId } = req.params;

      const result = await pool.query(
        `
      SELECT 1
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
      res.status(500).json({ message: "Failed to check rental" });
    }
  },
);

// ========================
// CREATE RENTAL (PENDING)
// ========================
// app.post("/rentals", async (req: Request, res: Response) => {
//   const { user_id, product_id, start_date, end_date, total_price } = req.body;

//   try {
//     const result = await pool.query(
//       `
//       INSERT INTO rentals (
//         user_id,
//         product_id,
//         start_date,
//         end_date,
//         total_price,
//         status
//       )
//       VALUES ($1, $2, $3, $4, $5, 'PENDING')
//       RETURNING *
//       `,
//       [user_id, product_id, start_date, end_date, total_price],
//     );

//     const rental = result.rows[0];

//     // EVENT: rental created
//     await publishRentalCreated({
//       rental_id: rental.id,
//       user_id: rental.user_id,
//       product_id: rental.product_id,
//       amount: rental.total_price,
//     });

//     res.status(201).json(rental);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({
//       message: "Internal Server Error",
//       error: String(err),
//     });
//   }
// });

app.post("/rentals", async (req: Request, res: Response) => {
  const { user_id, product_id, start_date, end_date, total_price, quantity } =
    req.body;
  console.log("REQ BODY:", req.body);

  if (!user_id || !product_id || !start_date || !end_date || !total_price) {
    return res.status(400).json({
      message: "Missing required fields",
    });
  }

  const safeQuantity = Number(quantity) > 0 ? Number(quantity) : 1;

  try {
    // 1. CREATE RENTAL (PENDING)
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

    // 2. DECREASE STOCK (CRITICAL STEP)
    try {
      await axios.put(
        `${PRODUCT_SERVICE_URL}/products/${product_id}/decrease-stock`,
        {
          quantity: safeQuantity || 1,
        },
      );
    } catch (stockErr: any) {
      console.error("Stock update failed:", stockErr.message);

      // optional rollback
      await pool.query(`DELETE FROM rentals WHERE id = $1`, [rental.id]);

      return res.status(400).json({
        message: "Stock not available, rental cancelled",
      });
    }

    // =========================
    // CREATE PAYMENT
    // =========================
    try {
      await axios.post(`${PAYMENT_SERVICE_URL}/payments`, {
        rental_id: rental.id,
        amount: rental.total_price,
        payment_method: "PENDING",
      });

      console.log("Payment created");
    } catch (paymentErr: any) {
      console.error("Payment creation failed:", paymentErr.message);

      // rollback rental
      await pool.query(`DELETE FROM rentals WHERE id = $1`, [rental.id]);

      // kembalikan stock
      await axios.put(
        `${PRODUCT_SERVICE_URL}/products/${product_id}/increase-stock`,
        {
          quantity: safeQuantity,
        },
      );

      return res.status(500).json({
        message: "Payment creation failed",
      });
    }

    // 3. EVENT (optional)
    await publishRentalCreated({
      rental_id: rental.id,
      user_id: rental.user_id,
      product_id: rental.product_id,
      amount: rental.total_price,
    });

    res.status(201).json(rental);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Internal Server Error",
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
// UPDATE STATUS GENERIC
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

// ========================
// RETURN RENTAL (SAFE VERSION)
// ========================
app.put("/rentals/:id/return", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // update hanya jika belum RETURNED
    const updateResult = await pool.query(
      `
      UPDATE rentals
      SET status = 'RETURNED'
      WHERE id = $1
        AND status != 'RETURNED'
      RETURNING *
      `,
      [id],
    );

    if (updateResult.rows.length === 0) {
      return res.status(404).json({
        message: "Rental not found or already returned",
      });
    }

    const rental = updateResult.rows[0];

    // EVENT: rental returned
    await publishRentalReturned({
      rental_id: rental.id,
      user_id: rental.user_id,
      product_id: rental.product_id,
    });

    res.json(rental);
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

// ========================
// CUSTOMER DASHBOARD RENTALS
// ========================
app.get("/rentals/customer/:userId", async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      `
      SELECT
        r.id,
        r.user_id,
        u.username,
        r.product_id,
        p.name AS product_name,
        p.image AS product_image,
        r.start_date,
        r.end_date,
        r.total_price,
        r.status,
        r.created_at
      FROM rentals r
      JOIN users u ON u.id = r.user_id
      JOIN products p ON p.id = r.product_id
      WHERE r.user_id = $1
      ORDER BY r.id DESC
      `,
      [userId],
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to load customer dashboard data",
    });
  }
});

// ========================
// START SERVER + RABBITMQ
// ========================
connectRabbitMQ()
  .then(async () => {
    await startPaymentConsumer(); // listen payment success/fail

    app.listen(3005, () => {
      console.log("Rental Service Running on Port 3005");
    });
  })
  .catch((err) => {
    console.error("Failed to start service:", err);
  });
