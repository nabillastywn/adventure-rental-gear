import { getChannel } from "../config/rabbitmq";

export async function publishRentalCreated(data: any) {
  const channel = getChannel();

  await channel.assertQueue("rental.created", {
    durable: true,
  });

  channel.sendToQueue("rental.created", Buffer.from(JSON.stringify(data)), {
    persistent: true,
  });

  console.log("📤 rental.created published", data);
}
