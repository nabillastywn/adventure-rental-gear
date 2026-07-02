import { createChannel } from "../config/rabbitmq";

export async function publishPaymentPaid(data: any) {
  const { conn, channel } = await createChannel();

  const queue = "payment.paid";

  await channel.assertQueue(queue, { durable: true });

  channel.sendToQueue(queue, Buffer.from(JSON.stringify(data)));

  setTimeout(() => conn.close(), 500);
}
