
from kafka import KafkaProducer
import json

producer = KafkaProducer(
    bootstrap_servers=["localhost:9092"],
    value_serializer=lambda data: json.dumps(data).encode("utf-8")
)

def send_traffic_data(data):
    try:
        producer.send("traffic-data", value=data)
        producer.flush()
        print("Traffic data sent to Kafka successfully!")
    except Exception as error:
        print("Kafka Error:", error)
