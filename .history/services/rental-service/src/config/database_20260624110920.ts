// src/config/database.ts

import { Pool } from "pg";

export const pool = new Pool({
  user: "admin",
  host: "postgres",
  database: "adventure_rental",
  password: "admin123",
  port: 5432,
});
