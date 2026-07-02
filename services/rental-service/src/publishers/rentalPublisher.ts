import { getChannel } from "../config/rabbitmq";

export async function publishRentalCreated(data: {
  rental_id: number;
  user_id: number;
  product_id: number;
  amount: number;
}) {
  const channel = getChannel();

  await channel.assertQueue("rental.created", {
    durable: true,
  });

  channel.sendToQueue("rental.created", Buffer.from(JSON.stringify(data)), {
    persistent: true,
  });

  console.log("Rental Created Event Published");
}
