import { pool } from "../config/database";
import { getChannel } from "../config/rabbitmq";

export async function startPaymentConsumer() {
  const channel = getChannel();

  const exchange = "payment.events";

  await channel.assertExchange(exchange, "fanout", {
    durable: true,
  });

  const q = await channel.assertQueue("notification.payment", {
    durable: true,
  });

  await channel.bindQueue(q.queue, exchange, "");

  console.log("🎧 Waiting payment.paid events...");

  channel.consume(q.queue, async (msg) => {
    if (!msg) return;

    try {
      const data = JSON.parse(msg.content.toString());

      console.log("📥 Event Received:", data);

      await pool.query(
        `
        INSERT INTO notifications
        (
          user_id,
          title,
          message
        )
        VALUES ($1,$2,$3)
        `,
        [
          1,
          "Payment Success",
          `Payment untuk rental ${data.rental_id} berhasil`,
        ],
      );

      console.log("✅ Notification created");

      channel.ack(msg);
    } catch (err) {
      console.error(err);
      channel.nack(msg);
    }
  });
}
