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
// app.get("/reviews", async (_, res) => {
//   try {
//     const result = await pool.query(`
//       SELECT *
//       FROM reviews
//       ORDER BY id DESC
//     `);

//     res.json(result.rows);
//   } catch (err) {
//     console.error(err);

//     res.status(500).json({
//       message: "Failed to fetch reviews",
//     });
//   }
// });

app.get("/reviews", async (_, res) => {
  try {
    const result = await pool.query(`
      SELECT
        r.id,
        r.rating,
        r.comment,
        r.created_at,
        r.rental_id,

        u.username,

        p.name AS product_name

      FROM reviews r
      JOIN users u
        ON u.id = r.user_id
      JOIN products p
        ON p.id = r.product_id

      ORDER BY r.created_at DESC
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
// app.post("/reviews", async (req, res) => {
//   try {
//     const { user_id, product_id, rating, comment } = req.body;

//     const rentalCheck = await axios.get(
//       `http://rental-service:3005/api/rentals/check/${user_id}/${product_id}`,
//     );

//     if (!rentalCheck.data.rented) {
//       return res.status(400).json({
//         message: "User has never rented this product",
//       });
//     }

//     const result = await pool.query(
//       `
//       INSERT INTO reviews (
//         user_id,
//         product_id,
//         rating,
//         comment
//       )
//       VALUES ($1,$2,$3,$4)
//       RETURNING *
//       `,
//       [user_id, product_id, rating, comment],
//     );

//     res.status(201).json(result.rows[0]);
//   } catch (err) {
//     console.error(err);

//     res.status(500).json({
//       message: "Failed to create review",
//       error: String(err),
//     });
//   }
// });

app.post("/reviews", async (req, res) => {
  try {
    const { rental_id, user_id, product_id, rating, comment } = req.body;

    // cek rental
    const rental = await pool.query(
      `
      SELECT *
      FROM rentals
      WHERE id = $1
      `,
      [rental_id],
    );

    if (rental.rows.length === 0) {
      return res.status(404).json({
        message: "Rental not found",
      });
    }

    const rentalData = rental.rows[0];

    // pastikan milik user
    if (rentalData.user_id !== user_id) {
      return res.status(403).json({
        message: "Unauthorized",
      });
    }

    // hanya rental selesai
    if (rentalData.status !== "COMPLETED") {
      return res.status(400).json({
        message: "Rental is not completed",
      });
    }

    // sudah pernah review?
    const exist = await pool.query(
      `
      SELECT id
      FROM reviews
      WHERE rental_id = $1
      `,
      [rental_id],
    );

    if (exist.rows.length > 0) {
      return res.status(400).json({
        message: "Review already exists",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO reviews
      (
        rental_id,
        user_id,
        product_id,
        rating,
        comment
      )
      VALUES ($1,$2,$3,$4,$5)
      RETURNING *
      `,
      [rental_id, user_id, product_id, rating, comment],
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

app.get("/reviews/rental/:rentalId", async (req, res) => {
  try {
    const { rentalId } = req.params;

    const result = await pool.query(
      `
      SELECT *
      FROM reviews
      WHERE rental_id = $1
      `,
      [rentalId],
    );

    if (result.rows.length === 0) {
      return res.json({
        reviewed: false,
      });
    }

    res.json({
      reviewed: true,
      review: result.rows[0],
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed",
    });
  }
});

// GET REVIEW BY ID
app.get("/reviews/:id", async (req, res) => {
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
app.get("/reviews/product/:productId", async (req, res) => {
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
app.put("/reviews/:id", async (req, res) => {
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
app.delete("/reviews/:id", async (req, res) => {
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
