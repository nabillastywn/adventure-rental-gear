import { getChannel } from "../config/rabbitmq";

export async function publishRentalStatusUpdated(data: any) {
  const channel = getChannel();

  await channel.assertExchange("rental.exchange", "fanout", {
    durable: true,
  });

  channel.publish(
    "rental.exchange",
    "",
    Buffer.from(
      JSON.stringify({
        event: "rental.status.updated",
        data,
      }),
    ),
  );
}
