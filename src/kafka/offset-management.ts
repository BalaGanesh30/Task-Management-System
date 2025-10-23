import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "offset-management-demo",
  brokers: ["localhost:9092"],
});

async function offsetDemo() {
  const producer = kafka.producer();
  await producer.connect();

  // Send some messages
  for (let i = 0; i < 5; i++) {
    await producer.send({
      topic: "offset-demo-topic",
      messages: [{ value: `Message ${i}` }],
    });
  }
  await producer.disconnect();

  // First consumer - read from beginning
  const consumer1 = kafka.consumer({ groupId: "offset-group" });
  await consumer1.connect();
  await consumer1.subscribe({
    topic: "offset-demo-topic",
    fromBeginning: true,
  });

  console.log("First consumer reading from beginning...");
  await consumer1.run({
    eachMessage: async ({ topic, partition, message }) => {
      console.log(
        `Consumer1: ${message.value?.toString()} at offset ${message.offset}`
      );
    },
  });

  // Wait and stop first consumer
  setTimeout(async () => {
    await consumer1.disconnect();
    console.log("First consumer stopped");

    // Send more messages
    const producer2 = kafka.producer();
    await producer2.connect();
    for (let i = 5; i < 10; i++) {
      await producer2.send({
        topic: "offset-demo-topic",
        messages: [{ value: `Message ${i}` }],
      });
    }
    await producer2.disconnect();

    // Second consumer - should resume from last offset
    const consumer2 = kafka.consumer({ groupId: "offset-group" });
    await consumer2.connect();
    await consumer2.subscribe({
      topic: "offset-demo-topic",
      fromBeginning: false,
    });

    console.log("Second consumer resuming from last offset...");
    await consumer2.run({
      eachMessage: async ({ topic, partition, message }) => {
        console.log(
          `Consumer2: ${message.value?.toString()} at offset ${message.offset}`
        );
      },
    });

    setTimeout(async () => {
      await consumer2.disconnect();
    }, 5000);
  }, 3000);
}

async function runOffsetDemo() {
  const admin = kafka.admin();
  await admin.connect();
  await admin.createTopics({
    topics: [
      {
        topic: "offset-demo-topic",
        numPartitions: 1,
        replicationFactor: 1,
      },
    ],
  });
  await admin.disconnect();

  await offsetDemo();
}

runOffsetDemo().catch(console.error);
