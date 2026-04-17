# ⚡ Electricity Tracker

> A full-stack IoT energy monitoring platform — ESP32 simulation via Wokwi, ThingSpeak ingestion, Spring Boot analytics, ML bill forecasting, and a live React dashboard.

---

## 🖼️ Screenshots

| Landing Page | Dashboard |
|---|---|
| _(add screenshot)_ | _(add screenshot)_ |

---

## 🧱 System Architecture

```
Wokwi ESP32  →  ThingSpeak (Cloud)  →  Spring Boot API  →  MySQL  →  React Dashboard
  (simulate)       (field1–5)           (REST + ML)        (store)    (live UI)
```

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| IoT Simulation | Wokwi + ESP32 sketch |
| Cloud Feed | ThingSpeak (fields 1–5) |
| Backend | Spring Boot 3, Java 21 |
| Database | MySQL 8 |
| Frontend | React 18, Chart.js |
| ML Prediction | OLS Linear Regression (pure Java) |

---

## ✨ Features

- **Live Device Telemetry** — voltage, current, power, energy per device in real time
- **ThingSpeak Feed** — per-device line chart with enriched tooltip (name, current, power)
- **Power & Energy Timelines** — full-width Chart.js line charts
- **Usage by Appliance & Room** — horizontal bar + donut charts
- **Efficiency Snapshot** — 4-metric stat grid
- **ML Bill Forecasting** — Ordinary Least Squares linear regression on daily energy; shows `y = mx + b`, R², and confidence bar
- **Alerts Panel** — high-load warnings, top appliance, room focus
- **ThingSpeak Sync** — one-click backend pull with animated spinner

---

## ⚙️ Setup

### Prerequisites

- Java 21+
- Maven
- Node.js 18+
- MySQL 8
- Wokwi account (for simulation)

---

### 1. Database

```sql
CREATE DATABASE electricity_db;
```

---

### 2. Backend

```bash
cd electricity
cp src/main/resources/application.properties.example \
   src/main/resources/application.properties
```

Edit `application.properties` and fill in your MySQL credentials and ThingSpeak channel ID:

```properties
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
thingspeak.channel-id=YOUR_CHANNEL_ID
```

Then run:

```bash
./mvnw spring-boot:run
# API available at http://localhost:8082
```

---

### 3. Frontend

```bash
cd frontend
npm install
npm start
# App available at http://localhost:3000
```

---

### 4. Wokwi Simulation

1. Open the ESP32 sketch inside `wokwi-esp32/`
2. Set your ThingSpeak **Write API Key** in the sketch
3. Run the simulation — it will push readings to ThingSpeak every 15 seconds
4. Click **Sync ThingSpeak** on the dashboard to ingest the latest feed

---

## 📡 ThingSpeak Field Mapping

| Field | Meaning |
|---|---|
| field1 | Device ID |
| field2 | Voltage (V) |
| field3 | Current (A) |
| field4 | Power (W) |
| field5 | Energy (kWh) |

---

## 🤖 ML Prediction Model

The prediction endpoint (`GET /api/electricity/prediction`) uses **Ordinary Least Squares (OLS) linear regression**:

- **Input:** daily energy totals (kWh) for the past N days
- **Model:** `y = slope·x + intercept` — fitted via closed-form OLS (no external libraries)
- **Confidence:** real R² score mapped to `[30–95]%`
- **Output:** tomorrow's predicted energy, projected monthly energy & bill

---

## 📁 Project Structure

```
electricity-tracker/
├── electricity/          # Spring Boot backend
│   ├── src/main/java/   # Controllers, Models, Services
│   └── src/main/resources/
│       ├── application.properties.example   ← safe template
│       └── application.properties           ← gitignored (add your creds)
├── frontend/             # React app
│   ├── src/pages/        # Dashboard, Home, Simulate, Devices
│   └── src/components/   # AppShell, shared components
└── wokwi-esp32/          # ESP32 Arduino sketch
```

---

## 📄 License

Academic project — 2026
