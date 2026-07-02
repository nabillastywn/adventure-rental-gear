import express from "express";
import { pool } from "./config/database";
import axios from "axios";

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "notification-service",
    status: "running",
  });
});

app.get("/api/notifications", async (_, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM notifications
      ORDER BY id DESC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to fetch notifications",
    });
  }
});

app.post("/api/notifications", async (req, res) => {
  try {
    const { user_id, title, message } = req.body;

    const result = await pool.query(
      `
      INSERT INTO notifications (
        user_id,
        title,
        message
      )
      VALUES ($1,$2,$3)
      RETURNING *
      `,
      [user_id, title, message],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to create notification",
      error: String(err),
    });
  }
});

app.get("/rentals/check/:userId/:productId", async (req, res) => {
  try {
    const { userId, productId } = req.params;

    const result = await pool.query(
      `
      SELECT *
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

    res.status(500).json({
      message: "Failed to check rental",
    });
  }
});

app.patch("/api/notifications/:id/read", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      UPDATE notifications
      SET is_read = true
      WHERE id = $1
      RETURNING *
      `,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to update notification",
    });
  }
});

app.delete("/api/notifications/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      DELETE FROM notifications
      WHERE id = $1
      RETURNING *
      `,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    res.json({
      message: "Notification deleted",
      data: result.rows[0],
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to delete notification",
    });
  }
});

app.listen(3007, () => {
  console.log("Notification Service Running on Port 3007");
});
