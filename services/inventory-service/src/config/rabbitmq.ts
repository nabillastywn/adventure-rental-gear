import amqp from "amqplib";

const RABBITMQ_URL = "amqp://rabbitmq";

let channel: amqp.Channel;

export async function connectRabbitMQ() {
  const connection = await amqp.connect(RABBITMQ_URL);

  channel = await connection.createChannel();

  console.log("✅ RabbitMQ Connected");

  return channel;
}

export function getChannel() {
  if (!channel) {
    throw new Error("RabbitMQ belum terkoneksi");
  }

  return channel;
}
