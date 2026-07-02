import { getChannel } from "../config/rabbitmq";
import { pool } from "../config/database";

export async function startRentalConsumer() {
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

      await pool.query(
        `
        UPDATE inventory
        SET stock = stock - 1
        WHERE product_id = $1
          AND stock > 0
        `,
        [data.product_id],
      );

      console.log("✅ Stock Updated");

      channel.ack(msg);
    } catch (err) {
      console.error(err);
      channel.nack(msg, false, false);
    }
  });
}
