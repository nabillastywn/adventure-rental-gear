import { getChannel } from "../config/rabbitmq";
import { pool } from "../config/database";

export async function startRentalCreatedConsumer() {
  const channel = getChannel();

  await channel.assertQueue("rental.created", {
    durable: true,
  });

  console.log("🎧 Waiting rental.created...");

  channel.consume("rental.created", async (msg) => {
    if (!msg) return;

    try {
      const data = JSON.parse(msg.content.toString());

      console.log("Rental Created:", data);

      await pool.query(
        `
        INSERT INTO payments (
            rental_id,
            amount,
            payment_method,
            payment_status
        )
        VALUES ($1,$2,'cash','PENDING')
        `,
        [data.rental_id, data.amount],
      );

      channel.ack(msg);
    } catch (err) {
      console.error(err);
      channel.nack(msg, false, false);
    }
  });
}
