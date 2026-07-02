import express from "express";

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "payment-service",
    status: "running",
  });
});

app.get("/payments", (_, res) => {
  res.json([
    {
      id: 1,
      amount: 50000,
      status: "paid",
    },
  ]);
});

app.listen(3006, () => {
  console.log("Payment Service Running on Port 3006");
});
