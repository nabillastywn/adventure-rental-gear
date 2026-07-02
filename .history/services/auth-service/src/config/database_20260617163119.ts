import { Pool } from "pg";

export const pool = new Pool({
  user: "postgres",
  host: "postgres",
  database: "adventure",
  password: "postgres",
  port: 5432,
});
