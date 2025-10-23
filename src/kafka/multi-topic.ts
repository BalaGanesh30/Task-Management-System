import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "multi-topic-demo",
  brokers: ["localhost:9092"],
});

async function multiTopicDemo() {
  const admin = kafka.admin();
  await admin.connect();

  // Create multiple topics
  await admin.createTopics({
    topics: [
      {
        topic: "orders",
        numPartitions: 2,
        replicationFactor: 1,
      },
      {
        topic: "payments",
        numPartitions: 2,
        replicationFactor: 1,
      },
    ],
  });

  await admin.disconnect();

  // Produce to both topics
  const producer = kafka.producer();
  await producer.connect();

  // Produce orders
  for (let i = 0; i < 5; i++) {
    await producer.send({
      topic: "orders",
      messages: [{ value: `Order ${i} for $${(i + 1) * 10}` }],
    });
    console.log(`Sent order ${i}`);
  }

  // Produce payments
  for (let i = 0; i < 3; i++) {
    await producer.send({
      topic: "payments",
      messages: [{ value: `Payment ${i} of $${(i + 1) * 25}` }],
    });
    console.log(`Sent payment ${i}`);
  }

  await producer.disconnect();

  // Consumer for orders
  const orderConsumer = kafka.consumer({ groupId: "orders-group" });
  await orderConsumer.connect();
  await orderConsumer.subscribe({ topic: "orders", fromBeginning: true });

  await orderConsumer.run({
    eachMessage: async ({ topic, message }) => {
      console.log(`ORDER: ${message.value?.toString()}`);
    },
  });

  // Consumer for payments
  const paymentConsumer = kafka.consumer({ groupId: "payments-group" });
  await paymentConsumer.connect();
  await paymentConsumer.subscribe({ topic: "payments", fromBeginning: true });

  await paymentConsumer.run({
    eachMessage: async ({ topic, message }) => {
      console.log(`PAYMENT: ${message.value?.toString()}`);
    },
  });

  setTimeout(async () => {
    await orderConsumer.disconnect();
    await paymentConsumer.disconnect();
  }, 10000);
}

multiTopicDemo().catch(console.error);
