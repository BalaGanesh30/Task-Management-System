import { Kafka, Partitioners } from "kafkajs";

const kafka = new Kafka({
  clientId: "kafka-learning-app",
  brokers: ["localhost:29092"],
});

// Create topic
async function createTopic() {
  const admin = kafka.admin();
  await admin.connect();

  try {
    await admin.createTopics({
      topics: [
        {
          topic: "test-topic",
          numPartitions: 3,
          replicationFactor: 1,
        },
      ],
    });
    console.log("Topic created successfully");
  } catch (error) {
    console.log("Topic might already exist:", error);
  }

  await admin.disconnect();
}

// Produce messages
async function produceMessages() {
  const producer = kafka.producer({
    createPartitioner: Partitioners.LegacyPartitioner,
  });

  await producer.connect();

  for (let i = 0; i < 10; i++) {
    await producer.send({
      topic: "test-topic",
      messages: [{ value: `Message ${i} at ${new Date().toISOString()}` }],
    });
    console.log(`Sent message ${i}`);
  }

  await producer.disconnect();
}

// Consume messages
async function consumeMessages() {
  const consumer = kafka.consumer({ groupId: "test-group" });

  await consumer.connect();
  await consumer.subscribe({ topic: "test-topic", fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      console.log({
        value: message.value?.toString(),
        partition,
        offset: message.offset,
      });
    },
  });

  // Stop after 10 seconds
  setTimeout(async () => {
    await consumer.disconnect();
  }, 10000);
}

// Run the demo
async function runBasicDemo() {
  await createTopic();
  await produceMessages();
  await consumeMessages();
}

runBasicDemo().catch(console.error);
