import { getChannel } from "../config/rabbitmq";
import { pool } from "../config/database";
import { publishInventoryUpdated } from "../publishers/inventoryPublisher";

export async function startRentalReturnedConsumer() {
  const channel = getChannel();

  await channel.assertQueue("rental.returned", {
    durable: true,
  });

  console.log("🎧 Waiting rental.returned events...");

  channel.consume("rental.returned", async (msg) => {
    if (!msg) return;

    try {
      const data = JSON.parse(msg.content.toString());

      console.log("📥 Event Received:", data);

      const result = await pool.query(
        `
        UPDATE inventory
        SET available_stock = available_stock + 1,
            updated_at = NOW()
        WHERE product_id = $1
        RETURNING *
        `,
        [data.product_id],
      );

      if (result.rowCount === 0) {
        console.log("❌ Product tidak ditemukan");
      } else {
        console.log("✅ Inventory Restored");
        console.log(result.rows[0]);

        await publishInventoryUpdated({
          product_id: result.rows[0].product_id,
          total_stock: result.rows[0].total_stock,
          available_stock: result.rows[0].available_stock,
        });
      }

      channel.ack(msg);
    } catch (err) {
      console.error(err);
      channel.nack(msg, false, false);
    }
  });
}
