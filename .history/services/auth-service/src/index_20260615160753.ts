import express from "express";
import jwt from "jsonwebtoken";

const app = express();
const SECRET_KEY = "adventure-secret";

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "auth-service",
    status: "running",
  });
});

app.post("/login", (_, res) => {
  const token = jwt.sign(
    {
      username: "admin",
    },
    SECRET_KEY,
    {
      expiresIn: "1h",
    },
  );

  res.json({
    token,
  });
});

app.listen(3001, () => {
  console.log("Auth Service Running on Port 3001");
});
