import { getChannel } from "../config/rabbitmq";

export async function publishRentalReturned(data: {
  rental_id: number;
  user_id: number;
  product_id: number;
}) {
  const channel = getChannel();

  await channel.assertQueue("rental.returned", {
    durable: true,
  });

  channel.sendToQueue("rental.returned", Buffer.from(JSON.stringify(data)), {
    persistent: true,
  });

  console.log("📤 rental.returned published", data);
}
