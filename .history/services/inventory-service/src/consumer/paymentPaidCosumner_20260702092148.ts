import { getChannel } from "../config/rabbitmq";
import { pool } from "../config/database";

export async function startPaymentPaidConsumer() {
  const channel = getChannel();

  await channel.assertQueue("payment.paid", {
    durable: true,
  });

  console.log("🎧 Waiting payment.paid events...");

  channel.consume("payment.paid", async (msg) => {
    if (!msg) return;

    try {
      const data = JSON.parse(msg.content.toString());

      console.log("📥 Payment Paid:", data);

      const result = await pool.query(
        `
        UPDATE inventory
        SET
          available_stock = available_stock - $1,
          updated_at = NOW()
        WHERE product_id = $2
          AND available_stock >= $1
        RETURNING *
        `,
        [data.quantity, data.product_id],
      );

      if (result.rowCount === 0) {
        console.log(`❌ Stock tidak cukup untuk product ${data.product_id}`);
      } else {
        console.log("✅ Stock berhasil dikurangi");
        console.table(result.rows);
      }

      channel.ack(msg);
    } catch (err) {
      console.error("payment.paid Consumer Error:", err);
      channel.nack(msg, false, false);
    }
  });
}
