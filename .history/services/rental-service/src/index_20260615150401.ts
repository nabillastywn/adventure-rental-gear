import express from "express";

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "rental-service",
    status: "running",
  });
});

app.get("/rentals", (_, res) => {
  res.json([
    {
      id: 1,
      customer: "Maulana Arya Yoga",
      product: "Tenda Dome",
      rentalDate: "2026-06-15",
      returnDate: "2026-06-17",
      status: "active",
    },
  ]);
});

app.listen(3005, () => {
  console.log("Rental Service Running on Port 3005");
});
