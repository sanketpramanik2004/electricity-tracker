# Wokwi ESP32 IoT Simulator

This Wokwi project simulates multiple smart-home electricity devices using one ESP32.

## ThingSpeak Fields

Configure your ThingSpeak channel fields like this:

```txt
field1 = deviceId
field2 = voltage
field3 = current
field4 = power
field5 = energy
```

## Device IDs

Create devices in the React app at:

```txt
http://localhost:3000/devices
```

Then update `src/main.cpp` so the `deviceId` values match the database IDs shown in the devices table.

Example:

```cpp
Appliance appliances[] = {
  {1, "AC-1", 3.0, 6.0, AC_LED_PIN},
  {2, "Fan-1", 0.3, 0.8, FAN_LED_PIN},
  {3, "Light-1", 0.1, 0.3, LIGHT_LED_PIN},
  {4, "Fridge-1", 0.8, 1.6, FRIDGE_LED_PIN}
};
```

## Run In VS Code

1. Open this `wokwi-esp32` folder in VS Code.
2. Install the PlatformIO extension if needed.
3. Build the project with PlatformIO.
4. Start the simulation using the Wokwi extension.
5. In the React dashboard, click `Sync ThingSpeak` or wait for backend auto-sync.

The Spring Boot backend expects this 5-field ThingSpeak format.
