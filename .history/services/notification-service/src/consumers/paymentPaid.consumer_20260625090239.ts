import { createChannel } from "../config/rabbitmq";
import { pool } from "../config/database";

export async function listenPaymentPaid() {
  const { channel } = await createChannel();

  await channel.assertQueue("payment.paid");

  channel.consume("payment.paid", async (msg) => {
    if (!msg) return;

    const data = JSON.parse(msg.content.toString());

    console.log("📩 notification event:", data);

    await pool.query(
      `INSERT INTO notifications (user_id, title, message)
       VALUES ($1, $2, $3)`,
      [
        data.user_id,
        "Payment Success",
        `Rental ${data.rental_id} berhasil dibayar`,
      ]
    );

    channel.ack(msg);
  });
}