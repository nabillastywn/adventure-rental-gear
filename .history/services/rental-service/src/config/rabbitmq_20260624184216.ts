import amqp from "amqplib";

const RABBIT_URL = "amqp://rabbitmq";

export async function createChannel() {
  const conn = await amqp.connect(RABBIT_URL);
  const channel = await conn.createChannel();
  return { conn, channel };
}
