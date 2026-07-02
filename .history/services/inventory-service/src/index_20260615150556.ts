import express from "express";

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "inventory-service",
    status: "running",
  });
});

app.get("/inventory", (_, res) => {
  res.json([
    {
      productId: 1,
      productName: "Tenda Dome",
      stock: 15,
    },
    {
      productId: 2,
      productName: "Sleeping Bag",
      stock: 8,
    },
  ]);
});

app.listen(3004, () => {
  console.log("Inventory Service Running on Port 3004");
});
