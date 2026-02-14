#include <WiFi.h>
#include <WebServer.h>

// --- Configuration ---
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const int pumpPin = 2; // GPIO pin for Pump or LED (Built-in LED is usually 2)
const int moisturePin = 34; // Analog pin for moisture sensor

WebServer server(80);

void setup() {
  Serial.begin(115200);
  pinMode(pumpPin, OUTPUT);
  digitalWrite(pumpPin, LOW); // Start with pump off
  // Analog pins are input by default, but explicitly setting mode is good practice
  pinMode(moisturePin, INPUT);

  // Connect to Wi-Fi
  WiFi.begin(ssid, password);
  Serial.println("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("");
  Serial.print("Connected to ");
  Serial.println(ssid);
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());

  // Define routes
  server.on("/water", HTTP_GET, []() {
    Serial.println("Water command received!");
    digitalWrite(pumpPin, HIGH); // Turn ON
    server.send(200, "application/json", "{\"status\":\"watering\"}");
    
    // Auto turn off after 1 second
    delay(1000); 
    digitalWrite(pumpPin, LOW);  // Turn OFF
    Serial.println("Watering complete.");
  });

  server.on("/moisture", HTTP_GET, []() {
    int sensorValue = analogRead(moisturePin); // 0-4095
    // Invert mapping: High value usually means dry (high resistance)
    // Adjust 4095 (dry) and 0 (wet) based on your sensor calibration
    // Mapping: 4095 -> 0%, 1500 -> 100% (Example values, tune as needed)
    int percentage = map(sensorValue, 4095, 1500, 0, 100); 
    percentage = constrain(percentage, 0, 100);
    
    String jsonResponse = "{\"moisture\": " + String(percentage) + "}";
    server.send(200, "application/json", jsonResponse);
  });

  server.onNotFound([]() {
    server.send(404, "text/plain", "Not found");
  });

  server.begin();
  Serial.println("HTTP server started");
}

void loop() {
  server.handleClient();
}
