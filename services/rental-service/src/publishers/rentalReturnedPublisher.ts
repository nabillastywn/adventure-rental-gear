import { getChannel } from "../config/rabbitmq";

export async function publishRentalReturned(data: {
  rental_id: number;
  product_id: number;
  quantity: number;
}) {
  const channel = getChannel();

  const exchange = "rental.events";

  await channel.assertExchange(exchange, "fanout", {
    durable: true,
  });

  channel.publish(exchange, "", Buffer.from(JSON.stringify(data)), {
    persistent: true,
  });

  console.log("📤 Publish rental.returned", data);
}
