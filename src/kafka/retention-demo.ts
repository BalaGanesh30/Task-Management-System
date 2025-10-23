import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "retention-demo",
  brokers: ["localhost:9092"],
});

async function retentionDemo() {
  const admin = kafka.admin();
  await admin.connect();

  // Create topic with 1 minute retention
  await admin.createTopics({
    topics: [
      {
        topic: "short-lived-topic",
        numPartitions: 1,
        replicationFactor: 1,
        configEntries: [
          { name: "retention.ms", value: "60000" }, // 1 minute
        ],
      },
    ],
  });

  console.log("Topic with 1min retention created");

  // Produce messages
  const producer = kafka.producer();
  await producer.connect();

  for (let i = 0; i < 5; i++) {
    await producer.send({
      topic: "short-lived-topic",
      messages: [{ value: `Message ${i} at ${new Date().toISOString()}` }],
    });
    console.log(`Sent message ${i}`);
  }

  await producer.disconnect();

  // Immediate consumption
  console.log("Consuming immediately after production...");
  const consumer1 = kafka.consumer({ groupId: "retention-group" });
  await consumer1.connect();
  await consumer1.subscribe({
    topic: "short-lived-topic",
    fromBeginning: true,
  });

  await consumer1.run({
    eachMessage: async ({ message }) => {
      console.log(`Immediate: ${message.value?.toString()}`);
    },
  });

  setTimeout(async () => {
    await consumer1.disconnect();
    console.log("Waiting for messages to expire (70 seconds)...");
  }, 5000);

  // Try to consume after retention period
  setTimeout(async () => {
    console.log("Trying to consume after retention period...");
    const consumer2 = kafka.consumer({ groupId: "retention-group" });
    await consumer2.connect();
    await consumer2.subscribe({
      topic: "short-lived-topic",
      fromBeginning: true,
    });

    let messageCount = 0;
    await consumer2.run({
      eachMessage: async ({ message }) => {
        messageCount++;
        console.log(`After retention: ${message.value?.toString()}`);
      },
    });

    setTimeout(async () => {
      await consumer2.disconnect();
      console.log(`Found ${messageCount} messages after retention period`);
    }, 5000);
  }, 75000); // 75 seconds total (5 + 70)
}

retentionDemo().catch(console.error);
