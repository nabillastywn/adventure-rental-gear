import express from "express";

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    service: "review-service",
    status: "running",
  });
});

app.get("/reviews", (_, res) => {
  res.json([
    {
      id: 1,
      user: "Maulana Yoga",
      rating: 5,
      comment: "Pelayanan sangat baik",
    },
  ]);
});

app.listen(3008, () => {
  console.log("Review Service Running on Port 3008");
});
