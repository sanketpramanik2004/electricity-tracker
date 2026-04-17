package com.example.electricity.controller;

import com.example.electricity.model.ElectricityData;
import com.example.electricity.model.Device;
import com.example.electricity.model.Room;
import com.example.electricity.repository.DeviceRepository;
import com.example.electricity.repository.ElectricityRepository;
import com.example.electricity.repository.RoomRepository;
import com.example.electricity.service.ThingSpeakSyncService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/electricity")
@CrossOrigin
public class ElectricityController {

    private static final double EMISSION_FACTOR = 0.82;
    private static final double BUILDING_AREA_SQFT = 1000;
    private static final double HIGH_POWER_WATTS = 1500;
    private static final double HIGH_MONTHLY_BILL = 1000;

    @Autowired
    private ElectricityRepository repo;

    @Autowired
    private DeviceRepository deviceRepo;

    @Autowired
    private RoomRepository roomRepo;

    @Autowired
    private ThingSpeakSyncService thingSpeakSyncService;

    @Value("${electricity.billing.rate-per-unit:8}")
    private double ratePerUnit;

    @PostMapping
    public ElectricityData save(@RequestBody ElectricityData data) {
        enrichReadingFromDevice(data);
        data.setTimestamp(LocalDateTime.now());
        return repo.save(data);
    }

    @GetMapping
    public List<ElectricityData> getAll() {
        return repo.findAllByOrderByTimestampAsc();
    }

    @GetMapping("/live-devices")
    public List<DeviceLiveReading> getLiveDeviceReadings() {
        List<Device> devices = deviceRepo.findAllByOrderByNameAsc();
        Map<Long, ElectricityData> latestByDeviceId = new LinkedHashMap<>();

        for (ElectricityData reading : repo.findAllByOrderByTimestampDesc()) {
            Long deviceId = reading.getDeviceId();
            if (deviceId == null || latestByDeviceId.containsKey(deviceId)) {
                continue;
            }
            latestByDeviceId.put(deviceId, reading);
        }

        List<DeviceLiveReading> liveReadings = new ArrayList<>();
        for (Device device : devices) {
            ElectricityData reading = latestByDeviceId.get(device.getId());
            Room room = device.getRoom();
            liveReadings.add(new DeviceLiveReading(
                    device.getId(),
                    device.getName(),
                    hasText(device.getApplianceType()) ? device.getApplianceType() : "General",
                    room != null ? room.getName() : "Unassigned",
                    device.isActive(),
                    reading != null ? reading.getVoltage() : 0,
                    reading != null ? reading.getCurrent() : 0,
                    reading != null ? reading.getPower() : 0,
                    reading != null ? reading.getEnergy() : 0,
                    reading != null ? reading.getTimestamp() : null,
                    reading != null ? reading.getSource() : "No readings",
                    reading != null ? minutesAgo(reading.getTimestamp()) : null
            ));
        }

        for (Map.Entry<Long, ElectricityData> entry : latestByDeviceId.entrySet()) {
            boolean knownDevice = devices.stream().anyMatch(device -> device.getId().equals(entry.getKey()));
            if (knownDevice) {
                continue;
            }

            ElectricityData reading = entry.getValue();
            liveReadings.add(new DeviceLiveReading(
                    entry.getKey(),
                    hasText(reading.getDeviceName()) ? reading.getDeviceName() : "Unknown device",
                    hasText(reading.getApplianceType()) ? reading.getApplianceType() : "Unknown appliance",
                    hasText(reading.getRoomName()) ? reading.getRoomName() : "Unknown room",
                    true,
                    reading.getVoltage(),
                    reading.getCurrent(),
                    reading.getPower(),
                    reading.getEnergy(),
                    reading.getTimestamp(),
                    hasText(reading.getSource()) ? reading.getSource() : "ThingSpeak",
                    minutesAgo(reading.getTimestamp())
            ));
        }

        return liveReadings;
    }

    @GetMapping("/summary")
    public DashboardSummary getSummary(@RequestParam(defaultValue = "month") String range) {
        List<ElectricityData> data = getReadingsForRange(range);
        double totalEnergy = data.stream().mapToDouble(ElectricityData::getEnergy).sum();
        double totalPower = data.stream().mapToDouble(ElectricityData::getPower).sum();
        double totalBill = totalEnergy * ratePerUnit;
        double predictedEnergy = predictEnergy(totalEnergy, range);
        double predictedBill = predictedEnergy * ratePerUnit;
        double carbonKg = totalEnergy * EMISSION_FACTOR;
        double predictedCarbonKg = predictedEnergy * EMISSION_FACTOR;
        double energyIntensity = totalEnergy / BUILDING_AREA_SQFT;

        return new DashboardSummary(
                totalEnergy,
                predictedEnergy,
                totalBill,
                predictedBill,
                totalPower,
                carbonKg,
                predictedCarbonKg,
                energyIntensity,
                data.size()
        );
    }

    @GetMapping("/usage-by-device")
    public List<UsageGroup> getUsageByDevice(@RequestParam(defaultValue = "month") String range) {
        return groupUsage(getReadingsForRange(range), "device");
    }

    @GetMapping("/usage-by-room")
    public List<UsageGroup> getUsageByRoom(@RequestParam(defaultValue = "month") String range) {
        return groupUsage(getReadingsForRange(range), "room");
    }

    @GetMapping("/usage-by-appliance")
    public List<UsageGroup> getUsageByAppliance(@RequestParam(defaultValue = "month") String range) {
        return groupUsage(getReadingsForRange(range), "appliance");
    }

    @GetMapping("/cost-change")
    public CostChange getCostChange() {
        YearMonth currentMonth = YearMonth.now();
        YearMonth previousMonth = currentMonth.minusMonths(1);

        double currentCost = getEnergyForMonth(currentMonth) * ratePerUnit;
        double previousCost = getEnergyForMonth(previousMonth) * ratePerUnit;
        double changePercent = previousCost > 0 ? ((currentCost - previousCost) / previousCost) * 100 : 0;

        return new CostChange(previousCost, currentCost, changePercent);
    }

    @GetMapping("/insights")
    public List<Insight> getInsights(@RequestParam(defaultValue = "month") String range) {
        List<ElectricityData> data = getReadingsForRange(range);
        double totalEnergy = data.stream().mapToDouble(ElectricityData::getEnergy).sum();
        double predictedBill = predictEnergy(totalEnergy, range) * ratePerUnit;
        double maxPower = data.stream().mapToDouble(ElectricityData::getPower).max().orElse(0);
        List<UsageGroup> applianceUsage = groupUsage(data, "appliance");
        List<UsageGroup> roomUsage = groupUsage(data, "room");

        java.util.ArrayList<Insight> insights = new java.util.ArrayList<>();

        if (data.isEmpty()) {
            insights.add(new Insight(
                    "info",
                    "No readings yet",
                    "Add a device reading to unlock usage alerts and recommendations."
            ));
            return insights;
        }

        if (maxPower >= HIGH_POWER_WATTS) {
            insights.add(new Insight(
                    "warning",
                    "High load detected",
                    "Peak power reached " + round(maxPower) + " W. Check heavy appliances running together."
            ));
        }

        if (predictedBill >= HIGH_MONTHLY_BILL) {
            insights.add(new Insight(
                    "warning",
                    "Bill may exceed target",
                    "Projected bill is around ₹" + round(predictedBill) + ". Reduce peak-hour usage to control cost."
            ));
        }

        applianceUsage.stream().findFirst().ifPresent(top -> insights.add(new Insight(
                "tip",
                "Top appliance group",
                top.name() + " used " + round(top.energy()) + " kWh in this range. Prioritize this category for savings."
        )));

        roomUsage.stream().findFirst().ifPresent(top -> insights.add(new Insight(
                "tip",
                "Room usage focus",
                top.name() + " is your highest-use room at " + round(top.energy()) + " kWh."
        )));

        if (insights.size() < 3) {
            insights.add(new Insight(
                    "success",
                    "Usage looks stable",
                    "No severe alerts found for this range. Keep tracking daily trends."
            ));
        }

        return insights;
    }

    @GetMapping("/prediction")
    public Prediction getPrediction(@RequestParam(defaultValue = "30") int days) {
        LocalDate today = LocalDate.now();
        LocalDateTime start = today.minusDays(Math.max(days, 1)).atStartOfDay();
        LocalDateTime end = today.atTime(LocalTime.MAX);
        List<ElectricityData> data = repo.findByTimestampBetweenOrderByTimestampAsc(start, end);

        if (data.isEmpty()) {
            return new Prediction(0, 0, 0, 0, "Insufficient data",
                    "Collect ThingSpeak readings for a few days to enable ML prediction.");
        }

        // Aggregate energy per calendar day
        Map<LocalDate, Double> dailyEnergy = data.stream()
                .filter(item -> item.getTimestamp() != null)
                .collect(Collectors.groupingBy(
                        item -> item.getTimestamp().toLocalDate(),
                        Collectors.summingDouble(ElectricityData::getEnergy)
                ));

        List<Map.Entry<LocalDate, Double>> sorted = dailyEnergy.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .toList();

        int n = sorted.size();

        if (n < 2) {
            // Not enough points for regression — fall back to single-day average
            double avg = sorted.get(0).getValue();
            YearMonth ym = YearMonth.now();
            int remaining = ym.lengthOfMonth() - today.getDayOfMonth();
            double currentMonthEnergy = getEnergyForMonth(ym);
            double monthlyEnergy = currentMonthEnergy + avg * remaining;
            return new Prediction(
                    round(avg),
                    round(monthlyEnergy),
                    round(monthlyEnergy * ratePerUnit),
                    20,
                    "Minimal data",
                    "Only " + n + " day(s) of data. Add more readings for ML regression."
            );
        }

        // ── Ordinary Least Squares: y = slope * x + intercept ──────────────
        // x = day index (0, 1, 2, …), y = daily energy (kWh)
        double[] xs = new double[n];
        double[] ys = new double[n];
        for (int i = 0; i < n; i++) {
            xs[i] = i;
            ys[i] = sorted.get(i).getValue();
        }

        double[] coefficients = linearRegression(xs, ys);
        double slope     = coefficients[0];
        double intercept = coefficients[1];
        double rSquared  = computeRSquared(xs, ys, slope, intercept);

        // Predict tomorrow = next index after the last observed day
        double tomorrowX = n;  // index n is "day after last observed day"
        double predictedTomorrowEnergy = Math.max(slope * tomorrowX + intercept, 0);

        // Project remaining days of this month using the regression line
        YearMonth currentMonth = YearMonth.now();
        int remainingDays = currentMonth.lengthOfMonth() - today.getDayOfMonth();
        double currentMonthEnergy = getEnergyForMonth(currentMonth);

        double projectedFuture = 0;
        for (int d = 1; d <= remainingDays; d++) {
            double futureX = tomorrowX + (d - 1);
            projectedFuture += Math.max(slope * futureX + intercept, 0);
        }
        double predictedMonthlyEnergy = currentMonthEnergy + projectedFuture;
        double predictedMonthlyBill   = predictedMonthlyEnergy * ratePerUnit;

        // Confidence = R² mapped to [30, 95] range, capped at 95
        double confidence = Math.min(95, Math.max(30, rSquared * 95));

        String label = n >= 7
                ? "Linear Regression (OLS) · " + n + " days"
                : "Early OLS Regression · " + n + " days";
        String note = String.format(
                "ML model: y = %.4f·x + %.4f  |  R² = %.2f  |  Confidence %.0f%%",
                slope, intercept, rSquared, confidence
        );

        return new Prediction(
                round(predictedTomorrowEnergy),
                round(predictedMonthlyEnergy),
                round(predictedMonthlyBill),
                round(confidence),
                label,
                note
        );
    }

    @GetMapping("/thingspeak")
    public Map<?, ?> getThingSpeakData() {
        return thingSpeakSyncService.fetchLatestThingSpeakResponse();
    }

    @PostMapping("/sync-thingspeak")
    public ThingSpeakSyncService.SyncResult syncThingSpeak() {
        return thingSpeakSyncService.syncLatest();
    }

    @DeleteMapping
    public void deleteAllReadings() {
        repo.deleteAll();
    }

    @DeleteMapping("/reset-all")
    public void resetAllData() {
        repo.deleteAll();
        deviceRepo.deleteAll();
        roomRepo.deleteAll();
    }

    private List<ElectricityData> getReadingsForRange(String range) {
        LocalDate today = LocalDate.now();
        LocalDateTime start;
        LocalDateTime end;

        if ("today".equalsIgnoreCase(range)) {
            start = today.atStartOfDay();
            end = today.atTime(LocalTime.MAX);
        } else if ("year".equalsIgnoreCase(range)) {
            start = LocalDate.of(today.getYear(), 1, 1).atStartOfDay();
            end = LocalDate.of(today.getYear(), 12, 31).atTime(LocalTime.MAX);
        } else {
            YearMonth month = YearMonth.from(today);
            start = month.atDay(1).atStartOfDay();
            end = month.atEndOfMonth().atTime(LocalTime.MAX);
        }

        return filterAnalyticsReadings(repo.findByTimestampBetweenOrderByTimestampAsc(start, end));
    }

    private double predictEnergy(double totalEnergy, String range) {
        if (!"month".equalsIgnoreCase(range)) {
            return totalEnergy;
        }

        LocalDate today = LocalDate.now();
        int currentDay = Math.max(today.getDayOfMonth(), 1);
        int daysInMonth = YearMonth.from(today).lengthOfMonth();
        return totalEnergy / currentDay * daysInMonth;
    }

    private double getEnergyForMonth(YearMonth month) {
        LocalDateTime start = month.atDay(1).atStartOfDay();
        LocalDateTime end = month.atEndOfMonth().atTime(LocalTime.MAX);

        return filterAnalyticsReadings(repo.findByTimestampBetweenOrderByTimestampAsc(start, end))
                .stream()
                .mapToDouble(ElectricityData::getEnergy)
                .sum();
    }

    /**
     * Ordinary Least Squares linear regression.
     * Returns double[]{slope, intercept} for the line y = slope*x + intercept.
     */
    private double[] linearRegression(double[] x, double[] y) {
        int n = x.length;
        double sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
        for (int i = 0; i < n; i++) {
            sumX  += x[i];
            sumY  += y[i];
            sumXY += x[i] * y[i];
            sumX2 += x[i] * x[i];
        }
        double denom = n * sumX2 - sumX * sumX;
        if (Math.abs(denom) < 1e-10) {
            // All x values identical — slope undefined, return flat average
            return new double[]{0, sumY / n};
        }
        double slope     = (n * sumXY - sumX * sumY) / denom;
        double intercept = (sumY - slope * sumX) / n;
        return new double[]{slope, intercept};
    }

    /**
     * Coefficient of determination R² — measures how well the regression
     * line fits the observed data.  R² = 1 means perfect fit.
     */
    private double computeRSquared(double[] x, double[] y, double slope, double intercept) {
        int n = y.length;
        double meanY = 0;
        for (double v : y) meanY += v;
        meanY /= n;

        double ssTot = 0, ssRes = 0;
        for (int i = 0; i < n; i++) {
            double predicted = slope * x[i] + intercept;
            ssTot += (y[i] - meanY)    * (y[i] - meanY);
            ssRes += (y[i] - predicted) * (y[i] - predicted);
        }
        if (ssTot < 1e-10) return 1.0; // all values equal — perfect trivial fit
        return Math.max(0, 1.0 - ssRes / ssTot);
    }

    private List<UsageGroup> groupUsage(List<ElectricityData> data, String groupBy) {
        Map<String, Double> grouped = data.stream()
                .collect(Collectors.groupingBy(
                        item -> getGroupName(item, groupBy),
                        Collectors.summingDouble(ElectricityData::getEnergy)
                ));

        return grouped.entrySet()
                .stream()
                .map(entry -> new UsageGroup(entry.getKey(), entry.getValue()))
                .sorted(Comparator.comparingDouble(UsageGroup::energy).reversed())
                .toList();
    }

    private String getGroupName(ElectricityData item, String groupBy) {
        Device device = resolveDevice(item);

        if ("room".equals(groupBy)) {
            if (device != null && device.getRoom() != null && hasText(device.getRoom().getName())) {
                return device.getRoom().getName();
            }
            return hasText(item.getRoomName()) ? item.getRoomName() : "Unknown room";
        }

        if ("appliance".equals(groupBy)) {
            if (device != null && hasText(device.getApplianceType())) {
                return device.getApplianceType();
            }
            return hasText(item.getApplianceType()) ? item.getApplianceType() : "Unknown appliance";
        }

        if (device != null && hasText(device.getName())) {
            return device.getName();
        }

        return hasText(item.getDeviceName()) ? item.getDeviceName() : "Unknown device";
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private double round(double value) {
        return Math.round(value * 10.0) / 10.0;
    }

    private List<ElectricityData> filterAnalyticsReadings(List<ElectricityData> readings) {
        return readings.stream()
                .filter(this::shouldIncludeInAnalytics)
                .toList();
    }

    private boolean shouldIncludeInAnalytics(ElectricityData reading) {
        Device device = resolveDevice(reading);
        if (device != null) {
            return true;
        }

        if (reading.getDeviceId() != null && reading.getDeviceId() > 0) {
            return false;
        }

        String applianceType = reading.getApplianceType();
        String roomName = reading.getRoomName();
        String deviceName = reading.getDeviceName();

        if ("Smart Meter".equalsIgnoreCase(applianceType)
                || "Wokwi Simulation".equalsIgnoreCase(roomName)
                || "ESP32 Smart Meter".equalsIgnoreCase(deviceName)) {
            return false;
        }

        return true;
    }

    private Device resolveDevice(ElectricityData reading) {
        if (reading.getDeviceId() == null || reading.getDeviceId() <= 0) {
            return null;
        }

        return deviceRepo.findById(reading.getDeviceId()).orElse(null);
    }

    private Long minutesAgo(LocalDateTime timestamp) {
        if (timestamp == null) {
            return null;
        }

        long diff = ChronoUnit.MINUTES.between(timestamp, LocalDateTime.now());
        return Math.max(diff, 0);
    }

    private void enrichReadingFromDevice(ElectricityData data) {
        if (data.getDeviceId() == null) {
            return;
        }

        Device device = deviceRepo.findById(data.getDeviceId()).orElse(null);
        if (device == null) {
            return;
        }

        data.setDeviceName(device.getName());
        data.setApplianceType(device.getApplianceType());

        Room room = device.getRoom();
        if (room != null) {
            data.setRoomName(room.getName());
        }
    }

    public record DashboardSummary(
            double totalEnergy,
            double predictedEnergy,
            double totalBill,
            double predictedBill,
            double totalPower,
            double carbonKg,
            double predictedCarbonKg,
            double energyIntensity,
            int readingCount
    ) {
    }

    public record UsageGroup(String name, double energy) {
    }

    public record CostChange(double previousCost, double currentCost, double changePercent) {
    }

    public record Insight(String type, String title, String message) {
    }

    public record Prediction(
            double predictedTomorrowEnergy,
            double predictedMonthlyEnergy,
            double predictedMonthlyBill,
            double confidence,
            String label,
            String note
    ) {
    }

    public record DeviceLiveReading(
            Long deviceId,
            String deviceName,
            String applianceType,
            String roomName,
            boolean active,
            double voltage,
            double current,
            double power,
            double energy,
            LocalDateTime timestamp,
            String source,
            Long minutesAgo
    ) {
    }
}
