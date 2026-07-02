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
 * EXTERNAL SERVICE CLIENT
 * (DITAMBAHKAN DI SINI)
 * =========================
 * LETAK: setelah import + app setup, sebelum CRUD logic
 */

const INVENTORY_SERVICE_URL = "http://inventory-service:3004";

const InventoryClient = {
  async getByProductId(productId: number) {
    const res = await fetch(
      `${INVENTORY_SERVICE_URL}/inventory/product/${productId}`,
    );

    if (!res.ok) {
      throw new Error("Inventory service error");
    }

    return res.json();
  },
};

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
 * STEP 3 - COMPOSITION ENDPOINT
 * (PRODUCT + INVENTORY)
 * =========================
 *
 * LETAK: setelah semua CRUD endpoint
 */

// GET PRODUCTS WITH STOCK (MICROSERVICES COMPOSITION)
app.get("/products-with-stock", async (_, res) => {
  try {
    const products = await pool.query("SELECT * FROM products ORDER BY id");

    const enriched = await Promise.all(
      products.rows.map(async (p) => {
        const stock = await InventoryClient.getByProductId(p.id);

        return {
          ...p,
          stock: stock?.stock ?? 0,
          reserved_stock: stock?.reserved_stock ?? 0,
        };
      }),
    );

    res.json(enriched);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      message: error.message || "Internal Server Error",
    });
  }
});

/**
 * =========================
 * START SERVER
 * =========================
 */
app.listen(3003, () => {
  console.log("Product Service Running on Port 3003");
});
