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
    service: "inventory-service",
    status: "running",
  });
});

/**
 * =========================
 * REPOSITORY LAYER
 * =========================
 */
const InventoryRepository = {
  async findAll() {
    return pool.query("SELECT * FROM inventory ORDER BY id");
  },

  async findByProductId(productId: number) {
    return pool.query(
      `
      SELECT *
      FROM inventory
      WHERE product_id = $1
      `,
      [productId],
    );
  },

  async reserve(productId: number, qty: number) {
    return pool.query(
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
  },

  async release(productId: number, qty: number) {
    return pool.query(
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
  },

  async commit(productId: number, qty: number) {
    return pool.query(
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
  },
};

/**
 * =========================
 * SERVICE LAYER
 * =========================
 */
const InventoryService = {
  async getAll() {
    const result = await InventoryRepository.findAll();
    return result.rows;
  },

  async getByProductId(productId: number) {
    const result = await InventoryRepository.findByProductId(productId);
    return result.rows[0] || null;
  },

  async reserve(productId: number, qty: number) {
    const result = await InventoryRepository.reserve(productId, qty);

    if (result.rows.length === 0) {
      throw new Error("Insufficient stock");
    }

    return result.rows[0];
  },

  async release(productId: number, qty: number) {
    const result = await InventoryRepository.release(productId, qty);

    if (result.rows.length === 0) {
      throw new Error("Release failed");
    }

    return result.rows[0];
  },

  async commit(productId: number, qty: number) {
    const result = await InventoryRepository.commit(productId, qty);

    if (result.rows.length === 0) {
      throw new Error("Nothing to commit");
    }

    return result.rows[0];
  },
};

/**
 * =========================
 * CONTROLLER LAYER
 * =========================
 */

// GET ALL INVENTORY
app.get("/inventory", async (_, res) => {
  try {
    const data = await InventoryService.getAll();
    res.json(data);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// GET BY PRODUCT ID (NEW - STEP 2)
app.get("/inventory/product/:productId", async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    const data = await InventoryService.getByProductId(productId);

    if (!data) {
      return res.json({
        product_id: productId,
        stock: 0,
        reserved_stock: 0,
      });
    }

    res.json(data);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// RESERVE STOCK
app.post("/inventory/reserve", async (req, res) => {
  try {
    const { productId, qty } = req.body;

    const data = await InventoryService.reserve(productId, qty);
    res.json(data);
  } catch (error: any) {
    res.status(400).json({
      message: error.message || "Internal Server Error",
    });
  }
});

// RELEASE STOCK
app.post("/inventory/release", async (req, res) => {
  try {
    const { productId, qty } = req.body;

    const data = await InventoryService.release(productId, qty);
    res.json(data);
  } catch (error: any) {
    res.status(500).json({
      message: error.message || "Internal Server Error",
    });
  }
});

// COMMIT STOCK
app.post("/inventory/commit", async (req, res) => {
  try {
    const { productId, qty } = req.body;

    const data = await InventoryService.commit(productId, qty);
    res.json(data);
  } catch (error: any) {
    res.status(400).json({
      message: error.message || "Internal Server Error",
    });
  }
});

/**
 * =========================
 * START SERVER
 * =========================
 */
app.listen(3004, () => {
  console.log("Inventory Service Running on Port 3004");
});
