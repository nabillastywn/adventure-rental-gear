import { pool } from "../config/database";
import { getChannel } from "../config/rabbitmq";

export async function startPaymentConsumer() {
  const channel = getChannel();

  const exchange = "payment.events";

  await channel.assertExchange(exchange, "fanout", {
    durable: true,
  });

  const q = await channel.assertQueue("rental.payment", {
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
        UPDATE rentals
        SET status = 'ACTIVE'
        WHERE id = $1
        `,
        [data.rental_id],
      );

      const rental = await pool.query(
        `
SELECT product_id
FROM rentals
WHERE id=$1
`,
        [data.rental_id],
      );

      await axios.post("http://inventory-service:3004/inventory/reserve", {
        product_id: rental.rows[0].product_id,
        qty: 1,
      });

      console.log(`✅ Rental ${data.rental_id} updated to ACTIVE`);

      channel.ack(msg);
    } catch (err) {
      console.error(err);
      channel.nack(msg);
    }
  });
}
