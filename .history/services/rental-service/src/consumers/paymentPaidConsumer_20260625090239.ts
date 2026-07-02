import { createChannel } from "../config/rabbitmq";
import { pool } from "../config/database";

export async function listenPaymentPaid() {
  const { channel } = await createChannel();

  const queue = "payment.paid";

  await channel.assertQueue(queue, { durable: true });

  channel.consume(queue, async (msg) => {
    if (!msg) return;

    const data = JSON.parse(msg.content.toString());

    console.log("📥 payment.paid received:", data);

    await pool.query(
      `UPDATE rentals SET status = 'ACTIVE' WHERE id = $1`,
      [data.rental_id]
    );

    channel.ack(msg);
  });
}