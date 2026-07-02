import express from "express";
import { pool } from "./config/database";
import jwt from "jsonwebtoken";
import cors from "cors";
import { connectRabbitMQ } from "./config/rabbitmq";
import { startPaymentPaidConsumer } from "./consumer/paymentPaidConsumer";
import { startRentalReturnedConsumer } from "./consumer/rentalReturnedConsumer";

const app = express();

const SECRET_KEY = "adventure-secret";

/**
 * =========================
 * MIDDLEWARE
 * =========================
 */
app.use(
  cors({
    origin: "http://localhost:4200",
    credentials: true,
  }),
);

app.use(express.json());

/**
 * LOG REQUEST
 */
app.use((req, res, next) => {
  console.log("➡️", req.method, req.url);
  next();
});

/**
 * =========================
 * AUTH MIDDLEWARE
 * =========================
 */
export const verifyToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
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

/**
 * =========================
 * REPOSITORY
 * =========================
 */
const InventoryRepository = {
  findAll() {
    return pool.query(`
        SELECT
            i.id,
            i.product_id,
            p.name AS product_name,
            p.category,
            p.rental_price,
            i.total_stock,
            i.available_stock,
            i.updated_at
        FROM inventory i
        JOIN products p
            ON p.id = i.product_id
        ORDER BY p.name
    `);
  },

  findByProductId(productId: number) {
    return pool.query(`SELECT * FROM inventory WHERE product_id = $1`, [
      productId,
    ]);
  },

  findByProductIds(productIds: number[]) {
    return pool.query(`SELECT * FROM inventory WHERE product_id = ANY($1)`, [
      productIds,
    ]);
  },

  addStock(productId: number, stock: number) {
    return pool.query(
      `
        UPDATE inventory
        SET
            total_stock = total_stock + $1,
            available_stock = available_stock + $1,
            updated_at = NOW()
        WHERE product_id = $2
        RETURNING *
        `,
      [stock, productId],
    );
  },

  create(productId: number, stock: number) {
    return pool.query(
      `
     INSERT INTO inventory
(
    product_id,
    total_stock,
    available_stock
)
VALUES
(
    $1,
    $2,
    $2
)

ON CONFLICT(product_id)

DO UPDATE

SET

total_stock =
inventory.total_stock + EXCLUDED.total_stock,

available_stock =
inventory.available_stock + EXCLUDED.available_stock,

updated_at = NOW()

RETURNING *;
      `,
      [productId, stock],
    );
  },

  updateStock(productId: number, stock: number) {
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

  delete(productId: number) {
    return pool.query(
      `
      DELETE FROM inventory
      WHERE product_id = $1
      RETURNING *
      `,
      [productId],
    );
  },

  reserve(productId: number, qty: number) {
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

  release(productId: number, qty: number) {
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

  commit(productId: number, qty: number) {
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
 * SERVICE
 * =========================
 */
const InventoryService = {
  async getAll() {
    const res = await InventoryRepository.findAll();
    return res.rows;
  },

  async getByProductId(productId: number) {
    const res = await InventoryRepository.findByProductId(productId);
    return res.rows[0] || null;
  },

  async getByProductIds(productIds: number[]) {
    const res = await InventoryRepository.findByProductIds(productIds);
    return res.rows;
  },

  async create(productId: number, stock: number) {
    const existing = await this.getByProductId(productId);

    if (existing) {
      return await this.addStock(productId, stock);
    }

    return await InventoryRepository.create(productId, stock);
  },

  async addStock(productId: number, stock: number) {
    const res = await InventoryRepository.addStock(productId, stock);
    return res.rows[0];
  },

  async updateStock(productId: number, stock: number) {
    const res = await InventoryRepository.updateStock(productId, stock);
    return res.rows[0];
  },

  async delete(productId: number) {
    const res = await InventoryRepository.delete(productId);
    return res.rows[0];
  },

  async reserve(productId: number, qty: number) {
    const res = await InventoryRepository.reserve(productId, qty);
    if (!res.rows.length) throw new Error("Insufficient stock");
    return res.rows[0];
  },

  async release(productId: number, qty: number) {
    const res = await InventoryRepository.release(productId, qty);
    if (!res.rows.length) throw new Error("Release failed");
    return res.rows[0];
  },

  async commit(productId: number, qty: number) {
    const res = await InventoryRepository.commit(productId, qty);
    if (!res.rows.length) throw new Error("Nothing to commit");
    return res.rows[0];
  },
};

/**
 * =========================
 * CONTROLLER
 * =========================
 */

// GET ALL INVENTORY
app.get("/inventory", verifyToken, async (req, res) => {
  try {
    const data = await InventoryService.getAll();
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// CREATE INVENTORY
app.post("/inventory", async (req, res) => {
  try {
    const { product_id, stock } = req.body;

    const data = await InventoryService.create(product_id, stock);

    res.status(201).json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// GET BY PRODUCT ID
app.get("/inventory/product/:productId", async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    const data = await InventoryService.getByProductId(productId);

    if (!data) {
      return res.json({
        product_id: productId,
        total_stock: 0,
        available_stock: 0,
      });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// UPDATE STOCK
app.put("/inventory/product/:productId", async (req, res) => {
  try {
    const productId = Number(req.params.productId);
    const { stock } = req.body;

    const data = await InventoryService.updateStock(productId, stock);

    res.json(data);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      message: error.message,
    });
  }
});

// DELETE INVENTORY
app.delete("/inventory/product/:productId", async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    const data = await InventoryService.delete(productId);

    res.json({
      message: "Inventory deleted",
      data,
    });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// BATCH
app.post("/inventory/batch", async (req, res) => {
  try {
    const { productIds } = req.body;

    if (!Array.isArray(productIds)) {
      return res.status(400).json({
        message: "productIds must be array",
      });
    }

    const data = await InventoryService.getByProductIds(productIds);

    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// RESERVE
app.post("/inventory/reserve", async (req, res) => {
  try {
    const { product_id, qty } = req.body;

    const data = await InventoryService.reserve(product_id, qty);

    res.json(data);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

// RELEASE
app.post("/inventory/release", async (req, res) => {
  try {
    const { product_id, qty } = req.body;

    const data = await InventoryService.release(product_id, qty);

    res.json(data);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

// COMMIT
app.post("/inventory/commit", async (req, res) => {
  try {
    const { product_id, qty } = req.body;

    const data = await InventoryService.commit(product_id, qty);

    res.json(data);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

/**
 * =========================
 * START SERVER
 * =========================
 */
connectRabbitMQ()
  .then(async () => {
    await startPaymentPaidConsumer();
    await startRentalReturnedConsumer();

    app.listen(3004, () => {
      console.log("Inventory Service Running on Port 3004");
    });
  })
  .catch(console.error);
