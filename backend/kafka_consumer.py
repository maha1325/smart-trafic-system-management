
from kafka import KafkaConsumer
import json

consumer = KafkaConsumer(
    "traffic-data",
    bootstrap_servers=["localhost:9092"],
    auto_offset_reset="earliest",
    enable_auto_commit=True,
    group_id="smart-traffic-group",
    value_deserializer=lambda data: json.loads(data.decode("utf-8"))
)

print("Kafka Consumer Started!")
print("Waiting for traffic data...")

try:
    for message in consumer:
        print("Received Traffic Data:", message.value)
except KeyboardInterrupt:
    print("Consumer stopped")
finally:
    consumer.close()
