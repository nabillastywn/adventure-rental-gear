import { getChannel } from "../config/rabbitmq";

export async function publishPaymentPaid(data: any) {
  const channel = getChannel();

  const queue = "payment.paid";

  await channel.assertQueue(queue, {
    durable: true,
  });

  channel.sendToQueue(queue, Buffer.from(JSON.stringify(data)));

  console.log("📤 Publish payment.paid", data);
}
