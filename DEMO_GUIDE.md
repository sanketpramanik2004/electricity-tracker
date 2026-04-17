# 🔌 Electricity Tracker - Complete Demo Guide

## Demo Overview
This guide shows how to demonstrate your electricity tracking system's key features: **real-time tracking**, **bill prediction**, and **threshold warnings**.

---

## 📋 Demo Setup (5 mins)

### Prerequisites
1. **Backend Running** - Spring Boot application (port 8082)
2. **Frontend Running** - React app (port 3000)  
3. **Database Ready** - Rooms and devices created
4. **ThingSpeak Account** - (Optional, for IoT data streaming)

### Quick Start Commands
```bash
# Terminal 1: Backend
cd electricity
mvn spring-boot:run

# Terminal 2: Frontend
cd frontend
npm start

# Terminal 3: IoT Simulator (Optional)
cd wokwi-esp32
# Open in Wokwi simulator to send ThingSpeak data
```

---

## 🎯 Demo Flow (15 mins)

### **Part 1: Dashboard Overview (2 mins)**
**What it shows:** Real-time electricity tracking

1. Open http://localhost:3000
2. Show these cards:
   - **Live Load**: Current power consumption in Watts
   - **Usage Estimate**: Energy consumed today vs. predicted for month
   - **Active Appliances**: Which devices use most energy (bar chart)
   - **Cost Predicted**: Donut chart showing current bill vs. projected remaining

**Key Points:**
- Charts update every 15 seconds
- Data comes from ESP32 IoT device or manual device readings
- All metrics are aggregated from device sensors

---

### **Part 2: Cost Tracking & Prediction (3 mins)**
**What it shows:** Bill calculation and prediction capabilities

1. Navigate Dashboard → Look at **"Cost Predicted"** section
   - Shows: Current bill (₹xxx) vs. Projected bill
   - Uses formula: `Total Energy (kWh) × ₹8/unit = Bill`

2. Click tabs to see different ranges:
   - **Today**: Energy consumed today
   - **Month**: Monthly bill tracking  
   - **Year**: Annual energy consumption

3. Look at **"AI Prediction"** card:
   - Tomorrow's estimated energy consumption
   - Predicted monthly bill based on current trend
   - Confidence percentage of prediction

**Demo Talk Points:**
- "If today's trend continues, your monthly bill will be ₹XXX"
- "The system predicts tomorrow's usage at XXX kWh based on historical patterns"
- Real-time updates help identify consumption patterns

---

### **Part 3: Threshold Warnings (3 mins)**
**What it shows:** Alert system for high consumption/costs

1. Scroll to **"Alerts & Recommendations"** card
2. Look for warning messages:

#### 🔴 **Warning: Monthly Bill Exceeds Threshold**
- Triggers when: Predicted monthly bill ≥ ₹1,000
- Shows: Red warning icon + recommendation text
- Example: "⚠️ Your predicted bill is ₹1,200. Consider reducing peak-hour usage."

#### 🟡 **High Power Device Detected**
- Triggers when: Any device consuming ≥ 1,500 Watts
- Shows: Yellow alert + device name
- Example: "⚠️ Air Conditioner drawing 2,000W. Consider usage optimization."

#### 🟢 **Recommendations**
- Add device readings for better insights
- Monitor daily trends
- Comparison with previous month

3. **To trigger warnings manually:**
   - Go to "Devices" page
   - Add a reading with high power/energy values
   - Refresh dashboard to see warnings appear

---

### **Part 4: Device Management (2 mins)**
**What it shows:** Room & appliance tracking

1. Click **"Devices"** link in sidebar
2. Create a test room:
   - Name: "Living Room"
   - Area: 500 sqft
   
3. Create test devices:
   - Name: "AC Unit"
   - Type: "Air Conditioner"
   - Room: "Living Room"

4. Add readings:
   - Voltage: 230V
   - Current: 8A  
   - Power: Auto-calculated = 1,840 W
   - Energy: 5 kWh (example)

5. **Result:** Dashboard updates with new device data

---

### **Part 5: Real-Time Monitoring (2 mins)**
**What it shows:** Live data streaming

1. **Sync ThingSpeak** button in top-right
   - Fetches real-time data from IoT devices
   - Shows: "Synced X new readings"

2. **ThingSpeak Feed** chart
   - Displays real Power and Current readings
   - Updates every 15 seconds
   - Green for Power, Teal for Current

3. **Why this matters:**
   - Real hardware (ESP32) sends data to ThingSpeak
   - System fetches and visualizes instantly
   - No manual data entry needed

---

### **Part 6: Environmental Impact (2 mins)**
**What it shows:** Carbon footprint & sustainability metrics

1. Scroll to **"Carbon Footprint"** card:
   - Emission: XX kg CO2 (current)
   - Predicted: XX kg CO2 (month-end)
   - Conversion: 1 kWh = 0.82 kg CO2 equivalent

2. **"Energy Intensity"** gauge:
   - kWh per sqft of building
   - Lower = more efficient
   - Benchmark: Compare against industry standards

3. **Green Energy Goal**:
   - Track renewable energy generated (future feature)
   - Offset carbon emissions

---

### **Part 7: Comparative Analysis (1 min)**
**What it shows:** Trends and changes

1. **"Change in Cost"** card:
   - Previous month bill vs. Current month
   - Up ▲ or Down ▼ arrow with percentage
   - Example: "▲ 15% increase in cost"

2. **Usage by Range**:
   - Toggle Today/Month/Year tabs
   - See how consumption changes over time
   - Identify peak usage patterns

---

## 🎬 Live Demo Scenarios

### Scenario 1: New Homeowner Setup
```
1. Show Devices page - "Create your first room"
2. Add Living Room, Bedroom, Kitchen
3. Add appliances (AC, Heater, Lights, etc.)
4. Add sample readings
5. Watch dashboard populate with insights
6. Point out first alerts & recommendations
```

### Scenario 2: High Bill Alert
```
1. Go to Devices → Add a high-power reading
   - Example: 200 kWh/month = ₹1,600 bill
2. Refresh Dashboard
3. Show RED WARNING in alerts section
4. Explain: "Bill exceeds ₹1,000 threshold"
5. Recommend: "Reduce AC usage by 2 hours/day = saves ₹200/month"
```

### Scenario 3: Device Comparison
```
1. Add multiple devices with different power ratings
2. Look at "Active Appliances" bar chart
3. Show: "AC uses 60% of total energy"
4. Suggest: "Replace with 5-star AC = 30% savings"
```

### Scenario 4: Monthly Planning
```
1. Click "Month" tab
2. Show bill progression chart
3. Highlight: "Predicted bill ₹950 (under ₹1,000 budget)"
4. Recommend: "Keep this pace, you're efficient!"
```

---

## 📊 Key Metrics to Highlight

| Metric | Example | What it shows |
|--------|---------|---------------|
| **Live Load** | 2,500 W | Current power draw |
| **Daily Energy** | 45 kWh | Energy used today |
| **Monthly Bill** | ₹850 | Current month cost |
| **Predicted Bill** | ₹920 | Projected month-end bill |
| **Carbon (CO2)** | 37 kg | Environmental impact |
| **Energy Intensity** | 0.045 kWh/sqft | Efficiency metric |
| **Confidence** | 87% | Prediction accuracy |

---

## ⚠️ Threshold Definitions

### Bill Warning Threshold
- **Limit:** ₹1,000/month
- **Status:** ✅ Green if < ₹900
- **Status:** 🟡 Yellow if ₹900-1,000  
- **Status:** 🔴 Red if > ₹1,000

### Power Warning Threshold
- **Limit:** 1,500 W per device
- **Status:** ✅ Green if normal
- **Status:** 🔴 Red if > 1,500 W

---

## 🔧 Troubleshooting During Demo

| Issue | Solution |
|-------|----------|
| Dashboard blank | Add device readings first |
| Charts not updating | Click "Sync ThingSpeak" button |
| No warnings showing | Add high-power/high-energy reading |
| Backend error | Check `mvn spring-boot:run` logs |
| Frontend not connecting | Verify `REACT_APP_API_BASE_URL=http://localhost:8082` |

---

## 💡 Demo Talking Points

1. **"Real-time Tracking"** 
   - "See your electricity consumption instantly"
   - "Updates every 15 seconds from IoT devices"

2. **"Predictive Intelligence"**
   - "We predict your monthly bill based on current usage"
   - "87% confidence in our AI models"

3. **"Smart Alerts"**
   - "Get warnings before your bill exceeds limits"
   - "Automatic recommendations to reduce costs"

4. **"Environmental Awareness"**
   - "Track your carbon footprint in real-time"
   - "See impact of energy choices on planet"

5. **"Cost Savings"**
   - "Compare spending month-to-month"
   - "Identify high-consuming appliances"
   - "Potential savings: 15-30% with optimization"

---

## 🎥 Recording Tips

If recording a video demo:
1. **Screen resolution:** 1920×1080 or higher
2. **Speed:** Normal speed (don't rush)
3. **Focus:** Each card for 5-10 seconds
4. **Narration:** Explain each metric as shown
5. **Highlights:** Show a warning alert by adding high reading first

---

## 📱 Mobile Demo

Responsive features:
- Dashboard works on tablet/mobile
- Sidebar collapses on small screens
- Swipe between tabs
- Touch-friendly buttons

---

## 🎯 Success Metrics for Demo

✅ User understands real-time tracking
✅ User sees cost prediction accuracy  
✅ User sees threshold warnings work
✅ User can identify high-consuming devices
✅ User understands environmental impact
✅ User impressed with AI predictions
✅ User wants to use the system

---

## 📞 Quick Reference

**API Endpoints Used:**
- `GET /api/electricity` - All readings
- `GET /api/electricity/bill` - Current bill
- `GET /api/electricity/prediction?days=30` - AI predictions
- `GET /api/electricity/insights?range=month` - Alerts & recommendations
- `GET /api/electricity/summary?range=month` - Key metrics

**Feature Requirements Met:**
- ✅ Tracks electricity in real-time
- ✅ Predicts monthly bills
- ✅ Shows warnings when bill exceeds ₹1,000
- ✅ Displays device breakdown
- ✅ Integrates with IoT (ThingSpeak)
- ✅ Provides environmental metrics
