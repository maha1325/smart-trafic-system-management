
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
from vehicle_detection import detect_vehicles
from kafka_producer import send_traffic_data
import tempfile
import os

app = FastAPI(
    title="Smart Traffic Management System",
    description="AI Based Smart Traffic Management Backend",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Smart Traffic Management Backend is Running!",
        "status": "Online"
    }

@app.get("/api/status")
def system_status():
    return {
        "system": "Smart Traffic Management System",
        "status": "Online",
        "vehicle_detection": "Ready",
        "traffic_signals": "Ready",
        "emergency_system": "Ready",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/traffic")
def traffic_data():
    return {
        "cars": 520,
        "buses": 85,
        "bikes": 430,
        "trucks": 210,
        "total_vehicles": 1245
    }

@app.post("/api/detect-vehicles")
async def detect_vehicle_api(image: UploadFile = File(...)):
    allowed_extensions = {".jpg", ".jpeg", ".png",".webp"}

    extension = os.path.splitext(image.filename or "")[1].lower()

    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Upload JPG, JPEG or PNG image only"
        )

    temp_path = None

    try:
        image_data = await image.read()

        if not image_data:
            raise HTTPException(
                status_code=400,
                detail="Uploaded image is empty"
            )

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=extension
        ) as temp_file:
            temp_file.write(image_data)
            temp_path = temp_file.name

        counts = detect_vehicles(temp_path)

        if "error" in counts:
            raise HTTPException(
                status_code=400,
                detail=counts["error"]
            )

        total = sum(counts.values())
        send_traffic_data({
    "cars": counts["cars"],
    "bikes": counts["bikes"],
    "buses": counts["buses"],
    "trucks": counts["trucks"],
    "total_vehicles": total,
    "timestamp": datetime.now().isoformat()
})

        return {
            "status": "success",
            "message": "Vehicle detection completed",
            "counts": counts,
            "total_vehicles": total
        }

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)
