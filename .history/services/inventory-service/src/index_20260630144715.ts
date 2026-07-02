import express from "express";
import { pool } from "./config/database";
import jwt from "jsonwebtoken";
import { connectRabbitMQ } from "./config/rabbitmq";
import { startRentalCreatedConsumer } from "./consumer/rental.consumer";
import { startRentalReturnedConsumer } from "./consumer/rentalReturnedConsumer";
import cors from "cors";

const app = express();

app.use(
  cors({
    origin: "http://localhost:4200",
    credentials: true,
  }),
);

app.use(express.json());
const SECRET_KEY = "adventure-secret";

app.use(express.json());

/**
 * =========================
 * AUTH MIDDLEWARE
 * =========================
 */
export const verifyToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      message: "No token provided",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET_KEY);

    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      message: "Invalid token",
    });
  }
};

/**
 * =========================
 * HEALTH CHECK
 * =========================
 */
app.get("/health", (_, res) => {
  res.json({
    service: "inventory-service",
    status: "running",
  });
});

app.use((req, res, next) => {
  console.log("➡️ REQUEST:", req.method, req.url);
  next();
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

  async findByProductIds(productIds: number[]) {
    return pool.query(
      `
      SELECT *
      FROM inventory
      WHERE product_id = ANY($1)
      `,
      [productIds],
    );
  },

  async create(productId: number, stock: number) {
    return pool.query(
      `
      INSERT INTO inventory
      (product_id, total_stock, available_stock)
      VALUES ($1,$2,$2)
      RETURNING *
      `,
      [productId, stock],
    );
  },

  async updateStock(productId: number, stock: number) {
    return pool.query(
      `
    UPDATE inventory
    SET total_stock = $1,
        available_stock = $1,
        updated_at = NOW()
    WHERE product_id = $2
    RETURNING *
    `,
      [stock, productId],
    );
  },

  async delete(productId: number) {
    return pool.query(
      `
      DELETE FROM inventory
      WHERE product_id = $1
      RETURNING *
      `,
      [productId],
    );
  },

  async reserve(productId: number, qty: number) {
    return pool.query(
      `
      UPDATE inventory
      SET available_stock = available_stock - $1,
          updated_at = NOW()
      WHERE product_id = $2
      AND available_stock >= $1
      RETURNING *
      `,
      [qty, productId],
    );
  },

  async release(productId: number, qty: number) {
    return pool.query(
      `
      UPDATE inventory
      SET available_stock = available_stock + $1,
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

  async getByProductIds(productIds: number[]) {
    const result = await InventoryRepository.findByProductIds(productIds);

    return result.rows;
  },

  async create(productId: number, stock: number) {
    const result = await InventoryRepository.create(productId, stock);

    return result.rows[0];
  },

  async updateStock(productId: number, stock: number) {
    const result = await InventoryRepository.updateStock(productId, stock);

    return result.rows[0];
  },

  async delete(productId: number) {
    const result = await InventoryRepository.delete(productId);

    return result.rows[0];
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
app.get("/", verifyToken, async (req, res) => {
  try {
    const data = await InventoryService.getAll();

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// CREATE INVENTORY
app.post("/", async (req, res) => {
  try {
    const { product_id, stock } = req.body;

    const data = await InventoryService.create(product_id, stock);

    res.status(201).json(data);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// GET INVENTORY BY PRODUCT
app.get("/product/:productId", async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    const data = await InventoryService.getByProductId(productId);

    if (!data) {
      return res.json({
        product_id: productId,
        stock: 0,
        available_stock: 0,
      });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// UPDATE STOCK
app.put("/product/:productId", async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    const { stock } = req.body;

    const data = await InventoryService.updateStock(productId, stock);

    res.json(data);
  } catch (error) {
    console.error("UPDATE ERROR:", error);

    res.status(500).json({
      message: "Internal Server Error",
      error,
    });
  }
});

// DELETE INVENTORY
app.delete("/product/:productId", async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    const data = await InventoryService.delete(productId);

    res.json({
      message: "Inventory deleted",
      data,
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// BATCH INVENTORY
app.post("/batch", async (req, res) => {
  try {
    const { productIds } = req.body;

    const data = await InventoryService.getByProductIds(productIds);

    res.json(data);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// RESERVE STOCK
app.post("/reserve", async (req, res) => {
  try {
    const { product_id, qty } = req.body;

    const data = await InventoryService.reserve(product_id, qty);

    res.json(data);
  } catch (error: any) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// RELEASE STOCK
app.post("/release", async (req, res) => {
  try {
    const { product_id, qty } = req.body;

    const data = await InventoryService.release(product_id, qty);

    res.json(data);
  } catch (error: any) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// COMMIT STOCK
app.post("/commit", async (req, res) => {
  try {
    const { product_id, qty } = req.body;

    const data = await InventoryService.commit(product_id, qty);

    res.json(data);
  } catch (error: any) {
    res.status(400).json({
      message: error.message,
    });
  }
});

/**
 * =========================
 * START SERVER
 * =========================
 */
async function startServer() {
  try {
    await connectRabbitMQ();

    await startRentalCreatedConsumer();
    await startRentalReturnedConsumer();

    app.listen(3004, () => {
      console.log("Inventory Service Running on Port 3004");
    });
  } catch (err) {
    console.error("Failed to start Inventory Service", err);
  }
}

startServer();
