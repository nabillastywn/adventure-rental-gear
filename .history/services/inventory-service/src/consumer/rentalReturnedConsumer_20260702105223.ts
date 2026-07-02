import { getChannel } from "../config/rabbitmq";
import { pool } from "../config/database";
import { publishInventoryUpdated } from "../publishers/inventoryPublisher";

export async function startRentalReturnedConsumer() {
  const channel = getChannel();

  const exchange = "rental.events";

  await channel.assertExchange(exchange, "fanout", {
    durable: true,
  });

  const q = await channel.assertQueue("inventory.rental.returned", {
    durable: true,
  });

  await channel.bindQueue(q.queue, exchange, "");

  console.log("🎧 Waiting rental.returned events...");

  channel.consume(q.queue, async (msg) => {
    if (!msg) return;

    try {
      const data = JSON.parse(msg.content.toString());

      console.log("📥 Rental Returned");
      console.table(data);

      const result = await pool.query(
        `
        UPDATE inventory
        SET
            available_stock = available_stock + $1,
            updated_at = NOW()
        WHERE product_id = $2
        RETURNING *
        `,
        [data.quantity, data.product_id],
      );

      if (result.rowCount === 0) {
        console.log("❌ Product tidak ditemukan");
      } else {
        console.log("✅ Inventory Restored");
        console.table(result.rows);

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
