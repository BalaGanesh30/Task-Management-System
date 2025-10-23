import { Kafka, Admin, Producer, Consumer } from "kafkajs";

const kafka = new Kafka({
  clientId: "lag-monitoring-demo",
  brokers: ["localhost:9092"],
});

// Define interfaces for the offset responses for type safety
interface PartitionOffset {
  partition: number;
  offset: string;
  high?: string;
  low?: string;
}

async function lagDemo() {
  const admin: Admin = kafka.admin();
  await admin.connect();

  // Check if topic exists first to avoid "Topic already exists" errors
  const existingTopics = await admin.listTopics();
  if (!existingTopics.includes("high-volume-topic")) {
    await admin.createTopics({
      topics: [
        {
          topic: "high-volume-topic",
          numPartitions: 2,
          replicationFactor: 1,
        },
      ],
    });
    console.log("Topic 'high-volume-topic' created.");
  } else {
    console.log("Topic 'high-volume-topic' already exists.");
  }

  // Fast producer
  async function runFastProducer(): Promise<{ stop: () => void; producer: Producer }> {
    const producer: Producer = kafka.producer();
    await producer.connect();

    let messageCount = 0;
    const interval = setInterval(async () => {
      try {
        for (let i = 0; i < 10; i++) {
          await producer.send({
            topic: "high-volume-topic",
            messages: [{ value: `Message ${messageCount++} at ${Date.now()}` }],
          });
        }
        console.log(`Produced 10 messages, total: ${messageCount}`);
      } catch (error) {
        console.error("Producer error:", error);
      }
    }, 1000);

    return {
      stop: () => {
        clearInterval(interval);
        console.log("Producer stopped.");
      },
      producer,
    };
  }

  // Slow consumer
  async function runSlowConsumer(): Promise<{ consumer: Consumer; getCount: () => number }> {
    const consumer: Consumer = kafka.consumer({ groupId: "slow-consumer-group" });
    await consumer.connect();
    await consumer.subscribe({
      topic: "high-volume-topic",
      fromBeginning: true,
    });

    let consumedCount = 0;
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        consumedCount++;
        console.log(`Consumed [${topic}-${partition}]: ${message.value?.toString()}, Offset: ${message.offset}`);
        // Simulate slow processing
        await new Promise((resolve) => setTimeout(resolve, 500));
      },
    });

    return {
      consumer,
      getCount: () => consumedCount,
    };
  }

  // Monitor lag - FIXED VERSION
// Monitor lag - FIXED VERSION
// Monitor lag - FIXED VERSION
async function monitorLag(groupId: string): Promise<{ stop: () => void }> {
  const admin = kafka.admin();
  await admin.connect();

  const interval = setInterval(async () => {
    try {
      // Fetch the latest offsets for the topic (what producers have written)
      const topicOffsets: PartitionOffset[] = await admin.fetchTopicOffsets("high-volume-topic");
      
      // Fetch the current committed offsets for the consumer group (where consumers are reading from)
      const groupOffsetsResponse = await admin.fetchOffsets({
        groupId,
        topics: ["high-volume-topic"],
      });

      // Transform the response to match PartitionOffset[] format
      const groupOffsets: PartitionOffset[] = groupOffsetsResponse.flatMap(topicData => 
        topicData.partitions.map(partition => ({
          partition: partition.partition,
          offset: partition.offset
        }))
      );

      // Create a map for group offsets for easy lookup by partition number
      const groupOffsetMap = new Map<number, string>();
      groupOffsets.forEach((offset) => {
        groupOffsetMap.set(offset.partition, offset.offset);
      });

      let totalLag = 0;
      
      // Calculate lag for each partition
      topicOffsets.forEach((partitionOffset) => {
        const groupOffset = groupOffsetMap.get(partitionOffset.partition) || "0";
        const lag = Math.max(0, parseInt(partitionOffset.offset) - parseInt(groupOffset));
        totalLag += lag;
        console.log(`Partition ${partitionOffset.partition} lag: ${lag} (Topic Offset: ${partitionOffset.offset}, Group Offset: ${groupOffset})`);
      });

      console.log(`Total lag for group ${groupId}: ${totalLag}\n`);
    } catch (error) {
      console.error("Error monitoring lag:", error);
    }
  }, 3000);

  return {
    stop: () => {
      clearInterval(interval);
      admin.disconnect();
      console.log("Lag monitor stopped.");
    },
  };
}



  try {
    const { stop: stopProducer, producer } = await runFastProducer();
    const { consumer, getCount } = await runSlowConsumer();
    const { stop: stopMonitor } = await monitorLag("slow-consumer-group");

    // Run for 30 seconds then stop
    setTimeout(async () => {
      console.log("\nShutting down...");
      stopProducer();
      stopMonitor();
      await producer.disconnect();
      await consumer.disconnect();
      await admin.disconnect(); // Disconnect the initial admin client
      console.log(`Final count: Consumed: ${getCount()}`);
      process.exit(0);
    }, 30000);

  } catch (error) {
    console.error("Error in demo setup:", error);
    await admin.disconnect();
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nReceived SIGINT. Shutting down gracefully...');
  process.exit(0);
});

lagDemo().catch(console.error);