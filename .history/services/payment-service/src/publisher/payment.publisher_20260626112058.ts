import { getChannel } from "../config/rabbitmq";

export async function publishPaymentPaid(data: any) {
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
