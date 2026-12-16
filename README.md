# 🚦 AI-Based Smart Traffic Management System

An intelligent traffic monitoring and management system that uses Artificial Intelligence and modern web technologies to detect vehicles, monitor traffic conditions, and generate traffic reports.

## 📌 Project Overview

The **AI-Based Smart Traffic Management System** is designed to improve traffic monitoring and management using AI-powered vehicle detection.

The system provides a user-friendly dashboard to monitor traffic information, detect vehicles from uploaded images, display vehicle statistics, and generate downloadable traffic reports.

It aims to reduce manual traffic monitoring and support smarter traffic management.

## 🎯 Objectives

- To detect vehicles using Artificial Intelligence.
- To monitor traffic conditions through a dashboard.
- To identify different types of vehicles.
- To display vehicle detection statistics.
- To generate and download traffic reports.
- To integrate Apache Kafka for real-time data streaming.

## ✨ Features

### 1. 📊 Traffic Dashboard
- Displays traffic monitoring information.
- Shows vehicle statistics.
- Provides a user-friendly interface.

### 2. 🤖 AI Vehicle Detection
- Upload traffic images.
- Detect vehicles using an AI-based detection model.
- Identify different vehicle categories.
- Display detection results.

### 3. 🚗 Vehicle Classification
The system monitors different vehicle categories:
- Cars
- Buses
- Bikes
- Trucks

### 4. 📈 Traffic Reports
- Generate traffic reports.
- View vehicle detection statistics.
- Download reports in CSV format.

### 5. 🔄 Kafka Integration
- Uses Apache Kafka for data streaming.
- Includes Kafka Producer and Consumer components.
- Supports communication between system components through Kafka topics.

### 6. 🎛️ AI Monitoring
- Enable or disable AI monitoring.
- Upload images for vehicle detection.
- View detection results through the dashboard.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | Backend API |
| React.js | Frontend development |
| JavaScript | Frontend functionality |
| CSS | User interface design |
| Apache Kafka | Real-time data streaming |
| Docker | Kafka environment |
| AI / YOLO | Vehicle detection |
| CSV | Report generation |
| Git & GitHub | Version control |

## 🏗️ System Architecture

```text
          User
           |
           v
    React Frontend
           |
           v
      FastAPI Backend
           |
           v
    AI Vehicle Detection
           |
           v
     Vehicle Results
           |
           v
      Kafka Producer
           |
           v
       Kafka Topic
           |
           v
      Kafka Consumer
           |
           v
    Traffic Data Processing
           |
           v
     Traffic Reports
```

## 📂 Project Structure

```text
Smart-Traffic-Management/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── main.py
│   ├── kafka_producer.py
│   ├── kafka_consumer.py
│   ├── requirements.txt
│   └── ...
│
├── .gitignore
└── README.md
```

*Note: Update the folder structure according to your actual repository.*

## ⚙️ Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- Docker Desktop
- Apache Kafka

### 1. Clone the Repository

```bash
git clone https://github.com/maha1325/smart-trafic-system-management.git
```

### 2. Navigate to Project Folder

```bash
cd smart-trafic-system-management
```

### 3. Start Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend API:

```text
http://127.0.0.1:8000
```

API Documentation:

```text
http://127.0.0.1:8000/docs
```

### 4. Start Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL displayed in the terminal.

### 5. Start Kafka

Start Docker Desktop and configure the Kafka broker and required topics before running the Kafka Producer and Consumer.

## 🔄 Working Process

1. User opens the Smart Traffic Management Dashboard.
2. The frontend communicates with the FastAPI backend.
3. User uploads a traffic image.
4. The AI model detects and classifies vehicles.
5. Detection results are displayed on the dashboard.
6. Kafka Producer sends traffic data to a Kafka topic.
7. Kafka Consumer receives and processes the streaming data.
8. Traffic reports can be generated and downloaded.

## 📸 Screenshots

Add your project screenshots here.

- Dashboard
- AI Vehicle Detection
- Vehicle Classification Results
- Traffic Reports
- CSV Report Download

## 🚀 Future Enhancements

- Live CCTV camera integration.
- Real-time traffic density analysis.
- Automatic traffic signal control.
- Accident detection.
- Emergency vehicle prioritization.
- Cloud-based traffic monitoring.

## 🎓 Project Conclusion

The AI-Based Smart Traffic Management System demonstrates how Artificial Intelligence, web technologies, and Apache Kafka can be combined to develop an intelligent traffic monitoring solution.

The project provides vehicle detection, classification, dashboard monitoring, and traffic report generation, helping create a foundation for smarter and more efficient traffic management.

## 👩‍💻 Developer

**Developed as an Academic Project**

GitHub Repository:  
https://github.com/maha1325/smart-trafic-system-management

---

⭐ If you find this project interesting, give this repository a star!
