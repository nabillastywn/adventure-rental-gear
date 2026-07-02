import { getChannel } from "../config/rabbitmq";
import { pool } from "../config/database";
import { publishInventoryUpdated } from "../publishers/inventoryPublisher";

export async function startRentalCreatedConsumer() {
  const channel = getChannel();

  await channel.assertQueue("rental.created", {
    durable: true,
  });

  console.log("🎧 Waiting rental.created events...");

  channel.consume("rental.created", async (msg) => {
    if (!msg) return;

    try {
      const data = JSON.parse(msg.content.toString());

      console.log("📥 Event Received:", data);

      const result = await pool.query(
        `
        UPDATE inventory
        SET available_stock = available_stock - 1,
            updated_at = NOW()
        WHERE product_id = $1
          AND available_stock > 0
        RETURNING *
        `,
        [data.product_id],
      );

      if (result.rowCount === 0) {
        console.log("❌ Product tidak ditemukan atau stock habis");
      } else {
        console.log("✅ Inventory Updated");
        console.log(result.rows[0]);
      }

      channel.ack(msg);
    } catch (err) {
      console.error(err);
      channel.nack(msg, false, false);
    }
  });
}
