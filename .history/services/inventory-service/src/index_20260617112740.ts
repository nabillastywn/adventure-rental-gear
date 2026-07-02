import express from "express";
import { pool } from "./config/database";

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "inventory-service",
    status: "running",
  });
});

app.get("/inventory", async (_, res) => {
  try {
    const result = await pool.query(`
      SELECT * FROM inventory ORDER BY id
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

app.listen(3004, () => {
  console.log("Inventory Service Running on Port 3004");
});
