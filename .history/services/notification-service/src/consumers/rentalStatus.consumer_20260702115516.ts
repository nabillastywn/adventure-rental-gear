import { getChannel } from "../config/rabbitmq";
import { sendWhatsApp } from "../services/whatsapp.service";

export async function startRentalStatusConsumer() {
  const channel = getChannel();

  await channel.assertExchange("rental.exchange", "fanout", {
    durable: true,
  });

  const q = await channel.assertQueue("notification.rental.status", {
    durable: true,
  });

  await channel.bindQueue(q.queue, "rental.exchange", "");

  channel.consume(q.queue, async (msg: any) => {
    if (!msg) return;

    const payload = JSON.parse(msg.content.toString());

    if (payload.event === "rental.status.updated") {
      const data = payload.data;

      await sendWhatsApp(
        data.user_phone,
        `🚀 Rental kamu sudah diproses
Produk: ${data.product_name}
Status: ${data.status}
ID: ${data.rental_id}`,
      );
    }

    channel.ack(msg);
  });
}
