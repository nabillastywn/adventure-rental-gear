import { getChannel } from "../config/rabbitmq";

export async function publishInventoryUpdated(data: {
  product_id: number;
  total_stock: number;
  available_stock: number;
}) {
  const channel = getChannel();

  await channel.assertQueue("inventory.updated", {
    durable: true,
  });

  channel.sendToQueue("inventory.updated", Buffer.from(JSON.stringify(data)), {
    persistent: true,
  });

  console.log("📤 inventory.updated published", data);
}
