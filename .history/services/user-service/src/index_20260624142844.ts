import express from "express";

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "user-service",
    status: "running",
  });
});

app.get("/api/users", (_, res) => {
  res.json([
    {
      id: 1,
      name: "Maulana Yoga",
      role: "customer",
    },
  ]);
});

app.listen(3002, () => {
  console.log("User Service Running on Port 3002");
});
