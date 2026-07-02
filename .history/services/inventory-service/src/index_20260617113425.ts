import express from "express";
import { pool } from "./config/database";

const app = express();
app.use(express.json());

// HEALTH CHECK
app.get("/", (_, res) => {
  res.json({
    service: "inventory-service",
    status: "running",
  });
});

// =====================
// GET ALL INVENTORY
// =====================
app.get("/inventory", async (_, res) => {
  try {
    const result = await pool.query("SELECT * FROM inventory ORDER BY id");

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// =====================
// RESERVE STOCK
// =====================
app.post("/inventory/reserve", async (req, res) => {
  try {
    const { productId, qty } = req.body;

    const result = await pool.query(
      `
      UPDATE inventory
      SET stock = stock - $1,
          reserved_stock = reserved_stock + $1,
          updated_at = NOW()
      WHERE product_id = $2
        AND stock >= $1
      RETURNING *
      `,
      [qty, productId],
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        message: "Insufficient stock",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// =====================
// RELEASE STOCK
// =====================
app.post("/inventory/release", async (req, res) => {
  try {
    const { productId, qty } = req.body;

    const result = await pool.query(
      `
      UPDATE inventory
      SET stock = stock + $1,
          reserved_stock = reserved_stock - $1,
          updated_at = NOW()
      WHERE product_id = $2
      RETURNING *
      `,
      [qty, productId],
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// =====================
// COMMIT STOCK
// =====================
app.post("/inventory/commit", async (req, res) => {
  try {
    const { productId, qty } = req.body;

    const result = await pool.query(
      `
      UPDATE inventory
      SET reserved_stock = reserved_stock - $1,
          updated_at = NOW()
      WHERE product_id = $2
        AND reserved_stock >= $1
      RETURNING *
      `,
      [qty, productId],
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        message: "Nothing to commit",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// =====================
// START SERVER
// =====================
app.listen(3004, () => {
  console.log("Inventory Service Running on Port 3004");
});
