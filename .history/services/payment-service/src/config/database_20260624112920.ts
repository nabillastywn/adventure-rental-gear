import { Pool } from "pg";

export const pool = new Pool({
  host: "localhost",
  port: 5432,
  user: "postgres",
  password: "postgres", // sesuaikan punyamu
  database: "adventure_rental",
});
