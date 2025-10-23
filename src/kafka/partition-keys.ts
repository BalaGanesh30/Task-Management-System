import { Kafka, Partitioners } from "kafkajs";

const kafka = new Kafka({
  clientId: "partition-key-demo",
  brokers: ["localhost:9092"],
});

async function produceWithKeys() {
  const producer = kafka.producer({
    createPartitioner: Partitioners.DefaultPartitioner,
  });

  await producer.connect();

  const users = ["user-123", "user-456", "user-789"];

  for (let i = 0; i < 15; i++) {
    const userKey = users[i % users.length];

    await producer.send({
      topic: "user-actions",
      messages: [
        {
          key: userKey,
          value: `Action ${i} from ${userKey} at ${new Date().toISOString()}`,
        },
      ],
    });

    console.log(`Sent message with key: ${userKey}`);
  }

  await producer.disconnect();
}

async function consumeAndTrackPartitions() {
  const consumer = kafka.consumer({ groupId: "partition-tracker" });
  const partitionMap = new Map();

  await consumer.connect();
  await consumer.subscribe({ topic: "user-actions", fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const key = message.key?.toString() || "no-key";
      const value = message.value?.toString();

      if (!partitionMap.has(key)) {
        partitionMap.set(key, partition);
        console.log(`Key "${key}" always goes to partition ${partition}`);
      }

      console.log(`Key: ${key}, Partition: ${partition}, Value: ${value}`);
    },
  });

  setTimeout(async () => {
    await consumer.disconnect();
  }, 15000);
}

async function runPartitionDemo() {
  // Create topic first
  const admin = kafka.admin();
  await admin.connect();
  await admin.createTopics({
    topics: [
      {
        topic: "user-actions",
        numPartitions: 3,
        replicationFactor: 1,
      },
    ],
  });
  await admin.disconnect();

  await produceWithKeys();
  await consumeAndTrackPartitions();
}

runPartitionDemo().catch(console.error);
