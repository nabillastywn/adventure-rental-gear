import express from "express";
import axios from "axios";
import { pool } from "./config/database";

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "review-service",
    status: "running",
  });
});

// GET ALL REVIEWS
app.get("/api/reviews", async (_, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM reviews
      ORDER BY id DESC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to fetch reviews",
    });
  }
});

// CREATE REVIEW
app.post("/api/reviews", async (req, res) => {
  try {
    const { user_id, product_id, rating, comment } = req.body;

    const rentalCheck = await axios.get(
      `http://rental-service:3005/api/rentals/check/${user_id}/${product_id}`,
    );

    if (!rentalCheck.data.rented) {
      return res.status(400).json({
        message: "User has never rented this product",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO reviews (
        user_id,
        product_id,
        rating,
        comment
      )
      VALUES ($1,$2,$3,$4)
      RETURNING *
      `,
      [user_id, product_id, rating, comment],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to create review",
      error: String(err),
    });
  }
});

// GET REVIEW BY ID
app.get("/api/reviews/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      SELECT *
      FROM reviews
      WHERE id = $1
      `,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to fetch review",
    });
  }
});

// GET REVIEWS BY PRODUCT
app.get("/api/reviews/product/:productId", async (req, res) => {
  try {
    const { productId } = req.params;

    const result = await pool.query(
      `
      SELECT *
      FROM reviews
      WHERE product_id = $1
      ORDER BY created_at DESC
      `,
      [productId],
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to fetch product reviews",
    });
  }
});

// UPDATE REVIEW
app.put("/api/reviews/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    const result = await pool.query(
      `
      UPDATE reviews
      SET
        rating = $1,
        comment = $2
      WHERE id = $3
      RETURNING *
      `,
      [rating, comment, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to update review",
    });
  }
});

// DELETE REVIEW
app.delete("/api/reviews/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      DELETE FROM reviews
      WHERE id = $1
      RETURNING *
      `,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    res.json({
      message: "Review deleted",
      data: result.rows[0],
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to delete review",
    });
  }
});

app.listen(3008, () => {
  console.log("Review Service Running on Port 3008");
});
