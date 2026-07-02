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
 * =========================
 */

const INVENTORY_SERVICE_URL = "http://inventory-service:3004";

const InventoryClient = {
  async getByProductIds(productIds: number[]) {
    const res = await fetch(`${INVENTORY_SERVICE_URL}/batch`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ productIds }),
    });

    console.log("Inventory Status:", res.status);

    const body = await res.text();

    console.log("Inventory Response:", body);

    if (!res.ok) {
      throw new Error(body);
    }

    return JSON.parse(body);
  },
};

/**
 * =========================
 * PRODUCT CRUD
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
    const { name, description, category, rental_price } = req.body;

    const result = await pool.query(
      `
      INSERT INTO products
      (
        name,
        description,
        category,
        rental_price
      )
      VALUES ($1,$2,$3,$4)
      RETURNING *
      `,
      [name, description, category, rental_price],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Internal Server Error",
      error,
    });
  }
});

/**
 * =========================
 * STEP 5 - OPTIMIZED COMPOSITION
 * =========================
 */

// GET PRODUCTS WITH STOCK (OPTIMIZED - NO N+1)
app.get("/products-with-stock", async (_, res) => {
  try {
    const products = await pool.query("SELECT * FROM products ORDER BY id");

    const productIds = products.rows.map((p) => p.id);

    const inventoryData = await InventoryClient.getByProductIds(productIds);

    const enriched = products.rows.map((p) => {
      const stock = inventoryData.find((i: any) => i.product_id === p.id);

      return {
        ...p,
        stock: stock?.stock ?? 0,
        reserved_stock: stock?.reserved_stock ?? 0,
      };
    });

    res.json(enriched);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      message: error.message || "Internal Server Error",
    });
  }
});

// UPDATE PRODUCT
app.put("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, category, rental_price } = req.body;

    console.log("TYPE CHECK:");
    console.log({
      name,
      description,
      category,
      rental_price: typeof rental_price,
      parsed_price: Number(rental_price),
      id: Number(id),
    });

    if (!name || !category) {
      return res.status(400).json({
        message: "name and category required",
      });
    }

    if (isNaN(Number(rental_price))) {
      return res.status(400).json({
        message: "rental_price must be number",
      });
    }

    console.log("🔵 UPDATE PRODUCT HIT");
    console.log("ID:", id);
    console.log("BODY:", req.body);

    const result = await pool.query(
      `
      UPDATE products
      SET
        name = $1,
        description = $2,
        category = $3,
        rental_price = $4
      WHERE id = $5
      RETURNING *
      `,
      [
        name,
        description,
        category,
        Number(rental_price), // 🔥 penting
        Number(id), // 🔥 penting
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error: any) {
    console.error("❌ UPDATE ERROR FULL:");
    console.error(error);
    console.error(error.message);
    console.error(error.stack);

    return res.status(500).json({
      message: "Internal Server Error",
      error: error.message, // 🔥 ini penting banget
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
      data: result.rows[0],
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
 * START SERVER
 * =========================
 */
app.listen(3003, () => {
  console.log("Product Service Running on Port 3003");
});
