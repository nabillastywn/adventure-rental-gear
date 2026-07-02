import express, { Request, Response } from "express";
import cors from "cors";
import { pool } from "./config/database";

const app = express();

app.use(cors());
app.use(express.json());

/**
 * =========================
 * HEALTH CHECK
 * =========================
 */
app.get("/health", (_req: Request, res: Response) => {
  res.json({
    service: "dashboard-service",
    status: "running",
  });
});

/**
 * =========================
 * DASHBOARD STATS
 * =========================
 */
app.get("/dashboard/stats", async (_req: Request, res: Response) => {
  try {
    const [users, products, rentals, payments] = await Promise.all([
      pool.query(`SELECT COUNT(*) FROM users`),
      pool.query(`SELECT COUNT(*) FROM products`),
      pool.query(`SELECT COUNT(*) FROM rentals`),
      pool.query(`SELECT COUNT(*) FROM payments`),
    ]);

    res.json({
      users: Number(users.rows[0].count),
      products: Number(products.rows[0].count),
      rentals: Number(rentals.rows[0].count),
      payments: Number(payments.rows[0].count),
    });
  } catch (err) {
    console.error("Dashboard Error:", err);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

/**
 * =========================
 * START SERVER
 * =========================
 */
const PORT = 3005;

app.listen(PORT, () => {
  console.log(`📊 Dashboard Service running on port ${PORT}`);
});
