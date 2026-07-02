import express from "express";

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "notification-service",
    status: "running",
  });
});

app.get("/notifications", (_, res) => {
  res.json([
    {
      id: 1,
      message: "Pembayaran berhasil",
    },
  ]);
});

app.listen(3007, () => {
  console.log("Notification Service Running on Port 3007");
});
