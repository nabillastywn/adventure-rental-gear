import { getChannel } from "../config/rabbitmq";

export async function publishPaymentPaid(data: {
  rental_id: number;
  product_id: number;
  quantity: number;
}) {
  const channel = getChannel();

  const exchange = "payment.events";

  await channel.assertExchange(exchange, "fanout", {
    durable: true,
  });

  channel.publish(exchange, "", Buffer.from(JSON.stringify(data)), {
    persistent: true,
  });

  console.log("📤 Publish payment.paid", data);
}
