# ⚡ Demo Checklist - 5 Minute Setup

Use this checklist before your demo to ensure everything works smoothly.

## Pre-Demo (Do this 10 mins before demo)

### Backend Setup
- [ ] Terminal 1 open, navigated to `electricity/` folder
- [ ] Run: `mvn spring-boot:run`
- [ ] Wait for: "Started ElectricityApplication"
- [ ] Verify: Port 8082 shows no errors

### Frontend Setup  
- [ ] Terminal 2 open, navigated to `frontend/` folder
- [ ] Run: `npm start`
- [ ] Wait for: Browser opens http://localhost:3000
- [ ] Check: "Fusion Smart" dashboard loads

### Database Check
- [ ] At least 1 **Room** created (e.g., "Living Room")
- [ ] At least 2 **Devices** created (e.g., "AC Unit", "Water Heater")
- [ ] At least 3-5 **Device Readings** added

**How to verify:**
- Go to http://localhost:3000/devices
- Check "Rooms" and "Devices" sections are populated
- If empty, create sample data now

---

## During Demo (Follow this flow)

### Opening (30 secs)
- [ ] Show http://localhost:3000 in full screen
- [ ] Point out: "Fusion Smart - Real-time Electricity Tracking"
- [ ] Show all cards visible on dashboard

### Demo Part 1: Live Tracking (1 min)
- [ ] Show **"Live Load"** card → Current Watts
- [ ] Show **"Usage Estimate"** chart → Power over time
- [ ] Show **"Active Appliances"** chart → Device breakdown
- [ ] Say: "Updates every 15 seconds from IoT devices"

### Demo Part 2: Bill Prediction (1.5 mins)
- [ ] Show **"Cost Predicted"** donut chart
- [ ] Show calculation: "Energy × ₹8 = Bill"
- [ ] Show **"AI Prediction"** card:
  - [ ] Tomorrow's energy estimate
  - [ ] Predicted monthly bill
  - [ ] Confidence percentage
- [ ] Click tabs: Today → Month → Year
- [ ] Say: "System learns patterns and predicts future costs"

### Demo Part 3: Threshold Warnings (1.5 mins)
**Option A: If warnings already showing**
- [ ] Scroll to **"Alerts & Recommendations"** card
- [ ] Point out red/yellow warning icons
- [ ] Read the warning messages aloud
- [ ] Explain: "These alerts help you avoid bill shock"

**Option B: If no warnings (add one first)**
1. [ ] Click "Devices" link in sidebar
2. [ ] Select a device (e.g., "AC Unit")
3. [ ] Click "Add Reading"
4. [ ] Enter HIGH values:
   - Voltage: 230
   - Current: 10
   - Power: 2300 W (high, auto-calculated)
   - Energy: 150 kWh (month total → bill ~₹1,200)
5. [ ] Submit
6. [ ] Go back to Dashboard
7. [ ] Refresh page
8. [ ] Show the RED WARNING that appears
9. [ ] Read: "Your predicted bill is ₹1,200. Consider reducing peak-hour usage."

### Demo Part 4: Devices Management (1 min)
- [ ] Click "Devices" link
- [ ] Show "Rooms" section with created rooms
- [ ] Show "Devices" section with devices by room
- [ ] Show device readings table
- [ ] Say: "Add readings from IoT sensors or manual inputs"

### Demo Part 5: Environmental Impact (30 secs)
- [ ] Scroll to **"Carbon Footprint"** card
- [ ] Show CO2 calculation: "Energy × 0.82 = kg CO2"
- [ ] Show **"Energy Intensity"** gauge
- [ ] Say: "Track environmental impact alongside cost"

### Closing (30 secs)
- [ ] Show all tabs again: Today/Month/Year
- [ ] Highlight key metrics visible
- [ ] Say: "Everything updates in real-time"
- [ ] Answer questions

---

## Test Data for Demo (Copy-Paste Ready)

### Sample Room
```
Name: Living Room
Area: 500 sqft
```

### Sample Device 1 (Normal)
```
Name: LED Lights
Type: Lighting
Room: Living Room
Active: Yes
```
**Add Reading:**
- Voltage: 230 V
- Current: 0.5 A
- Power: 115 W
- Energy: 8 kWh

### Sample Device 2 (High Usage - For Warning Demo)
```
Name: Air Conditioner
Type: Air Conditioner  
Room: Living Room
Active: Yes
```
**Add Reading (to trigger warning):**
- Voltage: 230 V
- Current: 10 A
- Power: 2300 W
- Energy: 150 kWh → **This will show ₹1,200 bill warning!**

### Sample Device 3 (Medium Usage)
```
Name: Water Heater
Type: Water Heater
Room: Living Room
Active: Yes
```
**Add Reading:**
- Voltage: 230 V
- Current: 5 A
- Power: 1150 W
- Energy: 60 kWh

---

## Metrics to Mention

### Current Bill
- Formula: Sum of all energy (kWh) × ₹8/unit
- Example: 100 kWh × ₹8 = ₹800

### Predicted Bill  
- Based on: Current month usage extrapolated to full month
- Example: If you've used ₹800 in 15 days → Predict ₹1,600 for full month

### Bill Threshold
- **Warning Trigger:** Predicted bill ≥ ₹1,000
- **Status:** Red alert shown in "Alerts & Recommendations"

### High Power Device Alert
- **Trigger:** Device power ≥ 1,500 W
- **Example:** AC (2000W) or Electric Heater (3000W)

---

## If Demo Fails

| Problem | Quick Fix |
|---------|-----------|
| Backend won't start | Check port 8082 not in use: `netstat -ano \| findstr :8082` |
| Frontend blank | Clear browser cache, hard refresh (Ctrl+Shift+R) |
| No data showing | Add device readings via Devices page first |
| Charts empty | Click "Sync ThingSpeak" or wait 15 secs for auto-refresh |
| Warnings not showing | Add a reading with Energy > 150 kWh to trigger |

---

## Post-Demo

- [ ] Thank audience
- [ ] Provide source code link
- [ ] Share feature roadmap if asked
- [ ] Collect feedback on what was impressive

---

## Feature Checklist (What to Emphasize)

✅ **Real-time Tracking**
- IoT data syncs automatically
- Updates every 15 seconds
- Multiple devices supported

✅ **Smart Predictions**  
- Tomorrow's energy forecast
- Monthly bill projection
- Confidence % shown

✅ **Threshold Warnings**
- Bill limit ₹1,000/month
- High power device alerts
- Automatic recommendations

✅ **Analytics**
- Power usage trends (line chart)
- Device breakdown (bar chart)
- Cost comparison (month-to-month)
- Carbon emissions tracking

✅ **Environmental**
- CO2 footprint calculation
- Energy intensity metric  
- Sustainability metrics

✅ **Professional UI**
- Dark mode dashboard
- Responsive design
- Interactive charts
- Real-time updates

---

## Demo Time Allocation

| Section | Time | Notes |
|---------|------|-------|
| Setup | 5 mins | Before demo |
| Opening | 0.5 mins | Show dashboard |
| Tracking | 1 min | Live data |
| Prediction | 1.5 mins | Bills & AI |
| **Warnings** | **1.5 mins** | ⭐ KEY FEATURE |
| Devices | 1 min | Management |
| Environment | 0.5 mins | Carbon metrics |
| Closing | 0.5 mins | Q&A |
| **TOTAL** | **≈7-8 mins** | Comfortable pace |

---

## Success = When Audience Says...

- "Wow, bill predictions are accurate!"
- "That warning feature could save me money!"
- "How much would this reduce my electricity bill?"
- "Can I download this for my home?"
- "This is production-ready!"

---

**Pro Tip:** Screenshot this checklist or print it. During demo, check items as you go. This keeps you on track and confident!
