
from ultralytics import YOLO
import cv2

# Load YOLO model
model = YOLO("yolov8n.pt")

# Vehicle classes in COCO dataset
VEHICLE_CLASSES = {
    2: "cars",
    3: "bikes",
    5: "buses",
    7: "trucks"
}

def detect_vehicles(image_path):
    image = cv2.imread(image_path)

    if image is None:
        return {"error": "Image not found"}

    results = model(image)

    counts = {
        "cars": 0,
        "bikes": 0,
        "buses": 0,
        "trucks": 0
    }

    for result in results:
        for box in result.boxes:
            class_id = int(box.cls[0])

            if class_id in VEHICLE_CLASSES:
                vehicle = VEHICLE_CLASSES[class_id]
                counts[vehicle] += 1

    return counts
