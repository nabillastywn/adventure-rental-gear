import { pool } from "../config/database";
import { getChannel } from "../config/rabbitmq";

export async function startPaymentConsumer() {
  const channel = getChannel();

  const queue = "payment.paid";

  await channel.assertQueue(queue, {
    durable: true,
  });

  console.log("🎧 Waiting payment.paid events...");

  channel.consume(queue, async (msg) => {
    if (!msg) return;

    try {
      const data = JSON.parse(msg.content.toString());

      console.log("📥 Event Received:", data);

      await pool.query(
        `
        UPDATE rentals
        SET status='ACTIVE'
        WHERE id=$1
        `,
        [data.rental_id],
      );

      console.log(`✅ Rental ${data.rental_id} updated to ACTIVE`);

      channel.ack(msg);
    } catch (err) {
      console.error(err);

      channel.nack(msg);
    }
  });
}
