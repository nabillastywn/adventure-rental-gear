import { Pool } from "pg";

export const pool = new Pool({
  host: process.env.DB_HOST || "postgres",
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || "admin",
  password: process.env.DB_PASSWORD || "admin123",
  database: process.env.DB_NAME || "adventure_rental",
});

pool
  .connect()
  .then(() => console.log("Notification DB Connected"))
  .catch((err) => console.error("DB Connection Error:", err));
