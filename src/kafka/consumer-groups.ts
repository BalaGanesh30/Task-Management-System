import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "consumer-groups-demo",
  brokers: ["localhost:29092"],
});

async function runConsumer(groupId: string, consumerId: string) {
  const consumer = kafka.consumer({ groupId });

  await consumer.connect();
  await consumer.subscribe({ topic: "test-topic", fromBeginning: false });

  console.log(`${consumerId} in group ${groupId} started`);

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      console.log(
        `${consumerId} received: ${message.value?.toString()} from partition ${partition}`
      );
    },
  });

  return consumer;
}

async function demoConsumerGroups() {
  // Two consumers in same group
  const consumer1 = await runConsumer("group-1", "Consumer-1A");

  setTimeout(async () => {
    await runConsumer("group-1", "Consumer-1B");
  }, 2000); // wait a bit before starting second

  setTimeout(async () => {
    await runConsumer("group-2", "Consumer-2A");
  }, 4000);

  // Let it run for 30 seconds
  setTimeout(async () => {
    await consumer1.disconnect();

    console.log("All consumers stopped");
  }, 30000);
}

demoConsumerGroups().catch(console.error);
