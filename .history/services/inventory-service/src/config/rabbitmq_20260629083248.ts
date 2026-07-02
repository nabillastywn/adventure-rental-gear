import amqp, { Channel } from "amqplib";

let channel: Channel;

export async function connectRabbitMQ() {
  const connection = await amqp.connect(
    process.env.RABBITMQ_URL || "amqp://rabbitmq"
  );

  channel = await connection.createChannel();

  console.log("✅ RabbitMQ Connected");
}

export function getChannel() {
  if (!channel) {
    throw new Error("RabbitMQ belum terhubung");
  }

  return channel;
}