import express from "express";

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "product-service",
    status: "running",
  });
});

app.get("/products", (_, res) => {
  res.json([
    {
      id: 1,
      name: "Tenda Dome",
      category: "Camping",
      price: 50000,
    },
    {
      id: 2,
      name: "Sleeping Bag",
      category: "Camping",
      price: 25000,
    },
  ]);
});

app.listen(3003, () => {
  console.log("Product Service Running on Port 3003");
});
