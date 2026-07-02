import express from "express";

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "auth-service",
    status: "running",
  });
});

app.post("/login", (_, res) => {
  res.json({
    token: "dummy-jwt-token",
  });
});

app.listen(3001, () => {
  console.log("Auth Service Running on Port 3001");
});
