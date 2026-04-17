import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
} from "chart.js";
import AppShell from "../components/AppShell";
import { api } from "../services/api";
import "./Dashboard.css";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
);

const REFRESH_MS = 15000;
const chartTextColor = "#d5deec";
const gridColor = "rgba(148, 163, 184, 0.18)";

const baseChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: chartTextColor,
        boxWidth: 10,
        boxHeight: 10
      }
    },
    tooltip: {
      backgroundColor: "#07111f",
      titleColor: "#ffffff",
      bodyColor: "#d5deec",
      borderColor: "rgba(148,163,184,0.28)",
      borderWidth: 1
    }
  },
  scales: {
    x: {
      ticks: { color: chartTextColor, maxRotation: 0, minRotation: 0 },
      grid: { color: "transparent" }
    },
    y: {
      ticks: { color: chartTextColor },
      grid: { color: gridColor }
    }
  }
};

function Dashboard() {
  const [readings, setReadings] = useState([]);
  const [liveDevices, setLiveDevices] = useState([]);
  const [summary, setSummary] = useState(null);
  const [usageByRoom, setUsageByRoom] = useState([]);
  const [usageByAppliance, setUsageByAppliance] = useState([]);
  const [costChange, setCostChange] = useState(null);
  const [insights, setInsights] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [thingSpeakFeeds, setThingSpeakFeeds] = useState([]);
  const [range, setRange] = useState("month");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [syncMessage, setSyncMessage] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setError("");

      const [
        readingsRes,
        summaryRes,
        liveDevicesRes,
        usageRoomRes,
        usageApplianceRes,
        costChangeRes,
        insightsRes,
        predictionRes,
        thingSpeakRes
      ] = await Promise.all([
        api.get("/api/electricity"),
        api.get(`/api/electricity/summary?range=${range}`),
        api.get("/api/electricity/live-devices"),
        api.get(`/api/electricity/usage-by-room?range=${range}`),
        api.get(`/api/electricity/usage-by-appliance?range=${range}`),
        api.get("/api/electricity/cost-change"),
        api.get(`/api/electricity/insights?range=${range}`),
        api.get("/api/electricity/prediction?days=30"),
        api.get("/api/electricity/thingspeak")
      ]);

      setReadings(Array.isArray(readingsRes.data) ? readingsRes.data : []);
      setSummary(summaryRes.data || null);
      setLiveDevices(Array.isArray(liveDevicesRes.data) ? liveDevicesRes.data : []);
      setUsageByRoom(Array.isArray(usageRoomRes.data) ? usageRoomRes.data : []);
      setUsageByAppliance(Array.isArray(usageApplianceRes.data) ? usageApplianceRes.data : []);
      setCostChange(costChangeRes.data || null);
      setInsights(Array.isArray(insightsRes.data) ? insightsRes.data : []);
      setPrediction(predictionRes.data || null);
      setThingSpeakFeeds(Array.isArray(thingSpeakRes.data?.feeds) ? thingSpeakRes.data.feeds : []);
    } catch (err) {
      setError("Unable to load dashboard data. Make sure the Spring Boot API and database are running.");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    fetchDashboard();
    const intervalId = window.setInterval(fetchDashboard, REFRESH_MS);
    return () => window.clearInterval(intervalId);
  }, [fetchDashboard]);

  const handleSync = async () => {
    try {
      setSyncing(true);
      setError("");
      setSyncMessage("");
      const response = await api.post("/api/electricity/sync-thingspeak");
      setSyncMessage(`ThingSpeak sync saved ${response.data?.saved || 0} new readings and skipped ${response.data?.skipped || 0}.`);
      await fetchDashboard();
    } catch (err) {
      setError("ThingSpeak sync failed. Check backend connectivity and the remote feed.");
    } finally {
      setSyncing(false);
    }
  };

  const metrics = useMemo(() => {
    const totalEnergy = Number(summary?.totalEnergy || 0);
    const predictedEnergy = Number(summary?.predictedEnergy || 0);
    const totalBill = Number(summary?.totalBill || 0);
    const predictedBill = Number(summary?.predictedBill || 0);
    const totalPower = Number(summary?.totalPower || 0);
    const carbonKg = Number(summary?.carbonKg || 0);
    const predictedCarbonKg = Number(summary?.predictedCarbonKg || 0);
    const energyIntensity = Number(summary?.energyIntensity || 0);
    const readingCount = Number(summary?.readingCount || 0);
    const changePercent = Number(costChange?.changePercent || 0);
    const currentCost = Number(costChange?.currentCost || totalBill);
    const previousCost = Number(costChange?.previousCost || 0);

    return {
      totalEnergy,
      predictedEnergy,
      totalBill,
      predictedBill,
      totalPower,
      carbonKg,
      predictedCarbonKg,
      energyIntensity,
      readingCount,
      changePercent,
      currentCost,
      previousCost
    };
  }, [costChange, summary]);

  const filteredReadings = useMemo(() => {
    return readings
      .map((item) => ({
        ...item,
        date: item.timestamp ? new Date(item.timestamp) : null
      }))
      .filter((item) => item.date && !Number.isNaN(item.date.getTime()));
  }, [readings]);

  const timelineChart = {
    labels: filteredReadings.slice(-12).map((item) => formatShortDate(item.date)),
    datasets: [
      {
        label: "Power (W)",
        data: filteredReadings.slice(-12).map((item) => Number(item.power) || 0),
        borderColor: "#3dd9b7",
        backgroundColor: "rgba(61, 217, 183, 0.16)",
        fill: true,
        tension: 0.35,
        pointRadius: 3
      }
    ]
  };

  const energyChart = {
    labels: filteredReadings.slice(-12).map((item) => formatShortDate(item.date)),
    datasets: [
      {
        label: "Energy (kWh)",
        data: filteredReadings.slice(-12).map((item) => Number(item.energy) || 0),
        borderColor: "#23b7ff",
        backgroundColor: "rgba(35, 183, 255, 0.16)",
        fill: true,
        tension: 0.35,
        pointRadius: 3
      }
    ]
  };

  const applianceChart = {
    labels: usageByAppliance.slice(0, 6).map((item) => item.name),
    datasets: [
      {
        label: "Energy (kWh)",
        data: usageByAppliance.slice(0, 6).map((item) => Number(item.energy) || 0),
        backgroundColor: ["#3dd9b7", "#ff8a4c", "#8b7bff", "#f15e8c", "#23b7ff", "#ffd166"],
        borderRadius: 6,
        barThickness: 18
      }
    ]
  };

  const roomChart = {
    labels: usageByRoom.slice(0, 5).map((item) => item.name),
    datasets: [
      {
        label: "Room share",
        data: usageByRoom.slice(0, 5).map((item) => Number(item.energy) || 0),
        backgroundColor: ["#3dd9b7", "#8b7bff", "#ff8a4c", "#23b7ff", "#f15e8c"],
        borderWidth: 0,
        cutout: "62%"
      }
    ]
  };

  const costChart = {
    labels: ["Previous Month", "Current Month"],
    datasets: [
      {
        label: "Cost (INR)",
        data: [metrics.previousCost, metrics.currentCost],
        backgroundColor: ["#415a77", "#3dd9b7"],
        borderRadius: 6,
        barThickness: 34
      }
    ]
  };

  // Build a lookup map: deviceId → deviceName from liveDevices
  const deviceMap = useMemo(() => {
    const map = {};
    liveDevices.forEach((d) => {
      if (d.deviceId != null) map[String(d.deviceId)] = d.deviceName || `Device ${d.deviceId}`;
    });
    return map;
  }, [liveDevices]);

  const thingSpeakChart = useMemo(() => {
    // Group feeds by deviceId (field1)
    const groups = {};
    thingSpeakFeeds.forEach((feed) => {
      const id = String(feed.field1 ?? "unknown");
      if (!groups[id]) groups[id] = [];
      groups[id].push(feed);
    });

    // One color per device slot
    const palette = ["#23b7ff", "#3dd9b7", "#ff8a4c", "#f472b6", "#a78bfa", "#fbbf24"];

    // Use all feed timestamps as shared labels (ISO → short time)
    const allTimes = thingSpeakFeeds.map((f) => formatDateTime(new Date(f.created_at)));

    const datasets = Object.entries(groups).map(([id, feeds], idx) => {
      const name = deviceMap[id] || `Device ${id}`;
      const color = palette[idx % palette.length];

      // Map voltage values aligned to allTimes
      const voltageByTime = {};
      feeds.forEach((f) => { voltageByTime[formatDateTime(new Date(f.created_at))] = Number(f.field2) || null; });

      return {
        label: name,
        data: allTimes.map((t) => voltageByTime[t] ?? null),
        borderColor: color,
        backgroundColor: color.replace(")", ", 0.12)").replace("rgb", "rgba"),
        tension: 0.3,
        pointRadius: 3,
        pointHoverRadius: 6,
        spanGaps: true,
        yAxisID: "yVoltage",
        // Store raw feeds on dataset for tooltip access
        _feeds: feeds,
        _id: id,
      };
    });

    return { labels: allTimes, datasets };
  }, [thingSpeakFeeds, deviceMap]);

  // Custom tooltip options for the ThingSpeak chart
  const thingSpeakTooltipOptions = useMemo(() => ({
    ...baseChartOptions,
    plugins: {
      ...baseChartOptions.plugins,
      tooltip: {
        ...baseChartOptions.plugins.tooltip,
        callbacks: {
          title(items) {
            return items[0]?.label ?? "";
          },
          label(item) {
            const deviceName = item.dataset.label;
            const voltage = item.parsed.y != null ? `${item.parsed.y.toFixed(1)} V` : "—";
            return `  ${deviceName}  ·  Voltage: ${voltage}`;
          },
          afterLabel(item) {
            // Find the raw feed for this point to show current too
            const feeds = item.dataset._feeds;
            const label = item.label;
            const feed = feeds?.find((f) => formatDateTime(new Date(f.created_at)) === label);
            if (!feed) return "";
            const current = feed.field3 ? `${Number(feed.field3).toFixed(2)} A` : "—";
            const power   = feed.field4 ? `${Number(feed.field4).toFixed(1)} W` : "—";
            return `  Current: ${current}   Power: ${power}`;
          }
        }
      }
    },
    scales: {
      x: {
        ticks: { color: chartTextColor, maxRotation: 0, minRotation: 0 },
        grid: { color: "transparent" }
      },
      yVoltage: {
        type: "linear",
        position: "left",
        title: { display: true, text: "Voltage (V)", color: "#23b7ff", font: { size: 11 } },
        ticks: { color: "#23b7ff" },
        grid: { color: gridColor }
      }
    }
  }), []);

  const actions = (
    <>
      <div className="range-tabs" aria-label="Date range">
        {["today", "month", "year"].map((item) => (
          <button
            key={item}
            type="button"
            className={range === item ? "active" : ""}
            onClick={() => setRange(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <button className="action-button" type="button" onClick={handleSync} disabled={syncing}>
        {syncing ? "Syncing..." : "Sync ThingSpeak"}
      </button>
    </>
  );

  return (
    <AppShell
      title="Energy Dashboard"
      subtitle="Live operations view across usage, cost, emissions, predictions, and IoT ingestion."
      actions={actions}
    >
      {error ? <div className="status-banner error">{error}</div> : null}
      {syncMessage ? <div className="status-banner success">{syncMessage}</div> : null}
      {loading ? <div className="status-banner info">Loading telemetry and portfolio metrics...</div> : null}

      <section className="stats-grid">
        <StatCard label="Total Energy" value={`${metrics.totalEnergy.toFixed(1)} kWh`} detail={`${rangeLabel(range)} consumption`} />
        <StatCard label="Projected Bill" value={`INR ${formatMoney(metrics.predictedBill)}`} detail={`Current bill INR ${formatMoney(metrics.totalBill)}`} />
        <StatCard label="Live Load" value={`${metrics.totalPower.toFixed(1)} W`} detail={`${metrics.readingCount} readings in range`} />
        <StatCard label="Carbon Footprint" value={`${metrics.carbonKg.toFixed(1)} kg`} detail={`Projected ${metrics.predictedCarbonKg.toFixed(1)} kg`} />
      </section>

      <section className="dashboard-layout">
        {/* ── 1. Live Device Telemetry ── */}
        <article className="panel panel-wide">
          <PanelHeader
            title="Live Device Telemetry"
            description="Latest synced voltage, current, power, and interval energy for each registered device."
          />
          {liveDevices.length === 0 ? (
            <EmptyState text="No live device telemetry yet. Create devices, send Wokwi readings, then sync ThingSpeak." />
          ) : (
            <div className="live-device-grid">
              {liveDevices.map((device) => (
                <article className={`live-device-card${device.active ? "" : " inactive"}`} key={`${device.deviceId}-${device.deviceName}`}>
                  <div className="live-device-topline">
                    <div>
                      <strong>{device.deviceName}</strong>
                      <span>{device.applianceType} · {device.roomName}</span>
                    </div>
                    <span className={`live-status${device.timestamp ? " online" : ""}`}>
                      {device.timestamp ? freshnessLabel(device.minutesAgo) : "No data"}
                    </span>
                  </div>

                  <div className="live-metrics">
                    <LiveMetric label="Voltage" value={`${Number(device.voltage || 0).toFixed(1)} V`} />
                    <LiveMetric label="Current" value={`${Number(device.current || 0).toFixed(2)} A`} />
                    <LiveMetric label="Power" value={`${Number(device.power || 0).toFixed(1)} W`} />
                    <LiveMetric label="Energy" value={`${Number(device.energy || 0).toFixed(4)} kWh`} />
                  </div>

                  <div className="live-device-footnote">
                    <span>{device.active ? "Active device" : "Inactive device"}</span>
                    <span>{device.source || "Unknown source"}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </article>

        {/* ── 2. ThingSpeak Feed ── */}
        <article className="panel panel-wide">
          <PanelHeader title="ThingSpeak Feed" description="Voltage per device from the latest ThingSpeak entries. Hover a point to see device name, current, and power." />
          {thingSpeakFeeds.length === 0 ? (
            <EmptyState text="ThingSpeak feed is empty or unavailable." />
          ) : (
            <div className="chart-frame tall">
              <Line
                data={thingSpeakChart}
                options={thingSpeakTooltipOptions}
              />
            </div>
          )}
        </article>

        {/* ── 3. Power Timeline (full width) ── */}
        <article className="panel">
          <PanelHeader
            title="Power Timeline"
            description="Recent stored readings from the local electricity dataset."
          />
          {filteredReadings.length === 0 ? (
            <EmptyState text="No readings available yet." />
          ) : (
            <div className="chart-frame tall">
              <Line data={timelineChart} options={baseChartOptions} />
            </div>
          )}
        </article>

        {/* ── 4. Energy Timeline (full width) ── */}
        <article className="panel">
          <PanelHeader
            title="Energy Timeline"
            description="Recent energy values synced per reading interval."
          />
          {filteredReadings.length === 0 ? (
            <EmptyState text="No energy readings available yet." />
          ) : (
            <div className="chart-frame tall">
              <Line data={energyChart} options={baseChartOptions} />
            </div>
          )}
        </article>

        {/* ── 5. Usage by Appliance (full width) ── */}
        <article className="panel">
          <PanelHeader title="Usage by Appliance" description="Top appliance groups by energy consumed." />
          {usageByAppliance.length === 0 ? (
            <EmptyState text="Appliance usage will appear after readings are linked to devices." />
          ) : (
            <div className="chart-frame medium">
              <Bar
                data={applianceChart}
                options={{
                  ...baseChartOptions,
                  indexAxis: "y",
                  plugins: { ...baseChartOptions.plugins, legend: { display: false } }
                }}
              />
            </div>
          )}
        </article>

        {/* ── 6. Usage by Room (full width) ── */}
        <article className="panel">
          <PanelHeader title="Usage by Room" description="Which rooms are driving energy demand." />
          {usageByRoom.length === 0 ? (
            <EmptyState text="Room analytics will appear once devices are assigned." />
          ) : (
            <div className="chart-frame medium">
              <Doughnut
                data={roomChart}
                options={{
                  ...baseChartOptions,
                  plugins: { ...baseChartOptions.plugins, legend: { position: "bottom" } }
                }}
              />
            </div>
          )}
        </article>

        {/* ── 7. Efficiency Snapshot (full width) ── */}
        <article className="panel">
          <PanelHeader title="Efficiency Snapshot" description="A quick operating view across bill, intensity, and emissions." />
          <div className="snapshot-list snapshot-list-inline">
            <SnapshotRow label="Current Bill" value={`INR ${formatMoney(metrics.totalBill)}`} />
            <SnapshotRow label="Projected Bill" value={`INR ${formatMoney(metrics.predictedBill)}`} />
            <SnapshotRow label="Energy Intensity" value={`${metrics.energyIntensity.toFixed(2)} kWh/sqft`} />
            <SnapshotRow label="Projected Energy" value={`${metrics.predictedEnergy.toFixed(1)} kWh`} />
          </div>
        </article>

        {/* ── 8. Alerts + Prediction (side by side) ── */}
        <div className="dashboard-row dashboard-row-two">
          <article className="panel">
            <PanelHeader title="Alerts and Recommendations" description="Signals produced by the backend insight rules." />
            {insights.length === 0 ? (
              <EmptyState text="No insight records returned." />
            ) : (
              <div className="insight-list">
                {insights.map((insight, index) => (
                  <div className={`insight-card ${insight.type || "info"}`} key={`${insight.title}-${index}`}>
                    <div className="insight-badge">{insight.type === "warning" ? "!" : insight.type === "success" ? "OK" : "i"}</div>
                    <div>
                      <strong>{insight.title}</strong>
                      <p>{insight.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>

          <article className="panel">
            <PanelHeader
              title="Prediction"
              description="Bill forecast powered by Ordinary Least Squares linear regression on daily energy readings."
            />
            {prediction ? (
              <div className="prediction-stack">
                <div className="prediction-ml-badge">
                  <span className="ml-chip">ML · OLS Regression</span>
                  <span className="ml-label">{prediction.label}</span>
                </div>

                <div className="prediction-callout">
                  <span>Tomorrow Estimate</span>
                  <strong>{Number(prediction.predictedTomorrowEnergy || 0).toFixed(1)} kWh</strong>
                </div>

                <div className="dual-metrics">
                  <div>
                    <span>Monthly Energy</span>
                    <strong>{Number(prediction.predictedMonthlyEnergy || 0).toFixed(1)} kWh</strong>
                  </div>
                  <div>
                    <span>Projected Bill</span>
                    <strong>₹ {Number(prediction.predictedMonthlyBill || 0).toFixed(0)}</strong>
                  </div>
                </div>

                <div className="confidence-bar-wrap">
                  <div className="confidence-bar-row">
                    <span>Model Confidence</span>
                    <strong>{Number(prediction.confidence || 0).toFixed(0)}%</strong>
                  </div>
                  <div className="confidence-bar-track">
                    <div
                      className="confidence-bar-fill"
                      style={{ width: `${Math.min(Number(prediction.confidence || 0), 100)}%` }}
                    />
                  </div>
                </div>

                <code className="prediction-equation">{prediction.note}</code>
              </div>
            ) : (
              <EmptyState text="Prediction data unavailable." />
            )}
          </article>
        </div>
      </section>
    </AppShell>
  );
}

function StatCard({ label, value, detail }) {
  return (
    <article className="stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function PanelHeader({ title, description }) {
  return (
    <div className="panel-header">
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function SnapshotRow({ label, value }) {
  return (
    <div className="snapshot-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function EmptyState({ text }) {
  return <div className="empty-state">{text}</div>;
}

function LiveMetric({ label, value }) {
  return (
    <div className="live-metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Number(value || 0));
}

function formatShortDate(date) {
  if (!date || Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric"
  }).format(date);
}

function formatDateTime(date) {
  if (!date || Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

function rangeLabel(range) {
  if (range === "today") {
    return "Today";
  }

  if (range === "year") {
    return "Year-to-date";
  }

  return "This month";
}

function freshnessLabel(minutesAgo) {
  if (minutesAgo == null) {
    return "No data";
  }

  if (minutesAgo < 1) {
    return "Just now";
  }

  if (minutesAgo === 1) {
    return "1 min ago";
  }

  if (minutesAgo < 60) {
    return `${minutesAgo} mins ago`;
  }

  const hoursAgo = Math.floor(minutesAgo / 60);
  return `${hoursAgo}h ago`;
}

export default Dashboard;
