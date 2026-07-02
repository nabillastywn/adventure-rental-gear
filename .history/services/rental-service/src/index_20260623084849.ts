import express from "express";

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "rental-service",
    status: "running",
  });
});

app.get("/rentals", async (_, res) => {
  try {
    const result = await pool.query(`
      SELECT
        r.id,
        u.username,
        p.name AS product_name,
        r.start_date,
        r.end_date,
        r.total_price,
        r.status
      FROM rentals r
      JOIN users u ON u.id = r.user_id
      JOIN products p ON p.id = r.product_id
      ORDER BY r.id
    `);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.listen(3005, () => {
  console.log("Rental Service Running on Port 3005");
});
