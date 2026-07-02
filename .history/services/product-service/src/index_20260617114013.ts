import express from "express";
import { pool } from "./config/database";

const app = express();
app.use(express.json());

/**
 * =========================
 * HEALTH CHECK
 * =========================
 */
app.get("/", (_, res) => {
  res.json({
    service: "product-service",
    status: "running",
  });
});

/**
 * =========================
 * PRODUCT CRUD (DATABASE ACCESS)
 * =========================
 */

// GET ALL PRODUCTS
app.get("/products", async (_, res) => {
  try {
    const result = await pool.query("SELECT * FROM products ORDER BY id");

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// GET PRODUCT BY ID
app.get("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query("SELECT * FROM products WHERE id = $1", [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// CREATE PRODUCT
app.post("/products", async (req, res) => {
  try {
    const { name, category, price, stock } = req.body;

    const result = await pool.query(
      `
      INSERT INTO products
      (name, category, price, stock)
      VALUES ($1,$2,$3,$4)
      RETURNING *
      `,
      [name, category, price, stock],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// UPDATE PRODUCT
app.put("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, price, stock } = req.body;

    const result = await pool.query(
      `
      UPDATE products
      SET
        name = $1,
        category = $2,
        price = $3,
        stock = $4
      WHERE id = $5
      RETURNING *
      `,
      [name, category, price, stock, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// DELETE PRODUCT
app.delete("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      DELETE FROM products
      WHERE id = $1
      RETURNING *
      `,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json({
      message: "Product deleted",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

/**
 * =========================
 * (READY FOR STEP 2)
 * INVENTORY INTEGRATION HOOK
 * =========================
 *
 * Nanti kita akan tambah:
 * GET /products-with-stock
 * (mengambil data dari inventory-service)
 */

/**
 * =========================
 * START SERVER
 * =========================
 */
app.listen(3003, () => {
  console.log("Product Service Running on Port 3003");
});
