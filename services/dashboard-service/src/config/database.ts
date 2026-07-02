import { Pool } from "pg";

export const pool = new Pool({
  host: "postgres",
  port: 5432,
  user: "admin",
  password: "admin123",
  database: "adventure_rental",
});
