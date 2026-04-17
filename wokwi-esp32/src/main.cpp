#include <Arduino.h>
#include <ThingSpeak.h>
#include <WiFi.h>

const char* ssid = "Wokwi-GUEST";
const char* password = "";

WiFiClient client;

// Keep this in sync with electricity/src/main/resources/application.properties
// and with the ThingSpeak channel you are using for the demo.
unsigned long myChannelNumber = 3338234;
const char* myWriteAPIKey = "32AGWLLZCYRQV48J";

const float VOLTAGE = 230.0;
const unsigned long SEND_INTERVAL_MS = 15000;

const int AC_LED_PIN = 18;
const int FAN_LED_PIN = 19;
const int LIGHT_LED_PIN = 21;
const int FRIDGE_LED_PIN = 22;

struct Appliance {
  int deviceId;
  const char* name;
  float minCurrent;
  float maxCurrent;
  int ledPin;
};

// IMPORTANT:
// These deviceId values must match the IDs from your React /devices page.
// Example setup used here:
// 1 = AC-1
// 2 = Fan-1
// 3 = Light-1
// 4 = Fridge-1
// ThingSpeak fields:
// field1 = deviceId, field2 = voltage, field3 = current,
// field4 = power, field5 = energy
Appliance appliances[] = {
  {1, "AC-1", 3.0, 6.0, AC_LED_PIN},
  {2, "Fan-1", 0.3, 0.8, FAN_LED_PIN},
  {3, "Light-1", 0.1, 0.3, LIGHT_LED_PIN},
  {4, "Fridge-1", 0.8, 1.6, FRIDGE_LED_PIN}
};

const int applianceCount = sizeof(appliances) / sizeof(appliances[0]);
unsigned long lastSendTime = 0;
int currentApplianceIndex = 0;

float randomFloat(float minValue, float maxValue) {
  float randomUnit = random(0, 10000) / 10000.0;
  return minValue + randomUnit * (maxValue - minValue);
}

void turnOffAllLeds() {
  for (int i = 0; i < applianceCount; i++) {
    digitalWrite(appliances[i].ledPin, LOW);
  }
}

void connectWiFi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("Connected to WiFi");
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());
}

void sendApplianceReading() {
  Appliance appliance = appliances[currentApplianceIndex];

  turnOffAllLeds();
  digitalWrite(appliance.ledPin, HIGH);

  float current = randomFloat(appliance.minCurrent, appliance.maxCurrent);
  float power = VOLTAGE * current;

  // Energy in kWh for one 15-second interval.
  float intervalHours = SEND_INTERVAL_MS / 3600000.0;
  float energy = power * intervalHours / 1000.0;

  ThingSpeak.setField(1, appliance.deviceId);
  ThingSpeak.setField(2, VOLTAGE);
  ThingSpeak.setField(3, current);
  ThingSpeak.setField(4, power);
  ThingSpeak.setField(5, energy);

  Serial.println("----------------------------");
  Serial.print("Device ID: ");
  Serial.println(appliance.deviceId);
  Serial.print("Device: ");
  Serial.println(appliance.name);
  Serial.print("Voltage: ");
  Serial.print(VOLTAGE);
  Serial.println(" V");
  Serial.print("Current: ");
  Serial.print(current, 2);
  Serial.println(" A");
  Serial.print("Power: ");
  Serial.print(power, 2);
  Serial.println(" W");
  Serial.print("Energy: ");
  Serial.print(energy, 6);
  Serial.println(" kWh");

  int response = ThingSpeak.writeFields(myChannelNumber, myWriteAPIKey);

  if (response == 200) {
    Serial.println("Data sent to ThingSpeak");
  } else {
    Serial.print("Error sending data. HTTP code: ");
    Serial.println(response);
  }

  currentApplianceIndex = (currentApplianceIndex + 1) % applianceCount;
}

void setup() {
  Serial.begin(115200);
  randomSeed(analogRead(0));

  for (int i = 0; i < applianceCount; i++) {
    pinMode(appliances[i].ledPin, OUTPUT);
  }
  turnOffAllLeds();

  connectWiFi();
  ThingSpeak.begin(client);
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    connectWiFi();
  }

  unsigned long currentTime = millis();

  if (lastSendTime == 0 || currentTime - lastSendTime >= SEND_INTERVAL_MS) {
    sendApplianceReading();
    lastSendTime = currentTime;
  }
}
