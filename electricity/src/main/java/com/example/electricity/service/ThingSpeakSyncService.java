package com.example.electricity.service;

import com.example.electricity.model.Device;
import com.example.electricity.model.ElectricityData;
import com.example.electricity.model.Room;
import com.example.electricity.repository.DeviceRepository;
import com.example.electricity.repository.ElectricityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.OffsetDateTime;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class ThingSpeakSyncService {

    private final RestClient restClient = RestClient.create();

    @Autowired
    private ElectricityRepository electricityRepo;

    @Autowired
    private DeviceRepository deviceRepo;

    @Value("${thingspeak.channel-id:3338234}")
    private String channelId;

    @Value("${thingspeak.results:10}")
    private int results;

    @Value("${thingspeak.sync.enabled:true}")
    private boolean syncEnabled;

    @Value("${thingspeak.default-device-id:0}")
    private Long defaultDeviceId;

    @Value("${thingspeak.default-voltage:230}")
    private double defaultVoltage;

    @Scheduled(
            fixedDelayString = "${thingspeak.sync.fixed-delay-ms:15000}",
            initialDelayString = "${thingspeak.sync.initial-delay-ms:10000}"
    )
    public void scheduledSync() {
        try {
            if (syncEnabled) {
                syncLatest();
            }
        } catch (Exception ex) {
            System.err.println("ThingSpeak sync failed: " + ex.getMessage());
        }
    }

    public SyncResult syncLatest() {
        Map response = fetchThingSpeakResponse(results);
        if (response == null) {
            return new SyncResult(0, 0);
        }

        Object feedsObject = response.get("feeds");

        if (!(feedsObject instanceof List<?> feeds)) {
            return new SyncResult(0, 0);
        }

        int saved = 0;
        int skipped = 0;

        for (Object feedObject : feeds) {
            if (!(feedObject instanceof Map<?, ?> feed)) {
                skipped++;
                continue;
            }

            Long entryId = toLong(feed.get("entry_id"));
            if (entryId == null || electricityRepo.existsByThingSpeakEntryId(entryId)) {
                skipped++;
                continue;
            }

            ElectricityData reading = mapFeedToReading(feed, entryId);
            electricityRepo.save(reading);
            saved++;
        }

        return new SyncResult(saved, skipped);
    }

    public Map<?, ?> fetchLatestThingSpeakResponse() {
        return fetchThingSpeakResponse(results);
    }

    public Map fetchThingSpeakResponse(int resultCount) {
        String url = "https://api.thingspeak.com/channels/" + channelId + "/feeds.json?results=" + resultCount;
        return restClient.get()
                .uri(url)
                .retrieve()
                .body(Map.class);
    }

    private ElectricityData mapFeedToReading(Map<?, ?> feed, Long entryId) {
        ElectricityData reading = new ElectricityData();
        reading.setThingSpeakEntryId(entryId);
        reading.setSource("ThingSpeak");
        // Wokwi mapping: field1 = deviceId, field2 = voltage, field3 = current,
        // field4 = power, field5 = energy.
        reading.setDeviceId(toLong(feed.get("field1")));
        reading.setVoltage(valueOrDefault(toDouble(feed.get("field2")), defaultVoltage));
        reading.setCurrent(toDouble(feed.get("field3")));
        reading.setPower(toDouble(feed.get("field4")));
        reading.setEnergy(toDouble(feed.get("field5")));
        reading.setTimestamp(parseCreatedAt(feed.get("created_at")));

        applyDeviceMetadata(reading);
        return reading;
    }

    private void applyDeviceMetadata(ElectricityData reading) {
        Long deviceId = reading.getDeviceId();
        if (deviceId == null || deviceId <= 0) {
            deviceId = defaultDeviceId;
        }

        Device device = deviceId != null && deviceId > 0
                ? deviceRepo.findById(deviceId).orElse(null)
                : null;

        if (device == null) {
            reading.setDeviceName("ESP32 Smart Meter");
            reading.setRoomName("Wokwi Simulation");
            reading.setApplianceType("Smart Meter");
            return;
        }

        reading.setDeviceId(device.getId());
        reading.setDeviceName(device.getName());
        reading.setApplianceType(device.getApplianceType());

        Room room = device.getRoom();
        if (room != null) {
            reading.setRoomName(room.getName());
        }
    }

    private LocalDateTime parseCreatedAt(Object value) {
        if (value == null) {
            return LocalDateTime.now();
        }

        return OffsetDateTime.parse(String.valueOf(value)).toLocalDateTime();
    }

    private double toDouble(Object value) {
        if (value == null) {
            return 0;
        }

        try {
            return Double.parseDouble(String.valueOf(value));
        } catch (NumberFormatException ex) {
            return 0;
        }
    }

    private double valueOrDefault(double value, double fallback) {
        return value == 0 ? fallback : value;
    }

    private Long toLong(Object value) {
        if (value == null) {
            return null;
        }

        try {
            return Long.parseLong(String.valueOf(value));
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    public record SyncResult(int saved, int skipped) {
    }
}
