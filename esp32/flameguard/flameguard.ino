#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// ====== SESUAIKAN KONFIGURASI INI ======
const char* WIFI_SSID = "ANDARA";
const char* WIFI_PASSWORD = "hondavario150cc";

// Ganti dengan IPv4 komputer yang menjalankan Node.js, contoh: 192.168.1.10
const char* SERVER_IP = " 10.156.8.201";
const int SERVER_PORT = 3000;
int thresholdValue = 2000;
String alarmMode = "AUTO";
String detectLogic = "BELOW"; // BELOW: api jika sensor < threshold | ABOVE: api jika sensor > threshold
// ====== PIN ======
#define FLAME_SENSOR_PIN 36
#define LED_PIN 2

// ====== INTERVAL ======
const unsigned long TELEMETRY_INTERVAL = 500;
const unsigned long CONFIG_INTERVAL = 1000;

unsigned long lastTelemetry = 0;
unsigned long lastConfig = 0;


void connectWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  Serial.print("Menghubungkan ke Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWi-Fi terhubung!");
  Serial.print("IP ESP32: ");
  Serial.println(WiFi.localIP());
}

String serverUrl(const String& path) {
  return "http://" + String(SERVER_IP) + ":" + String(SERVER_PORT) + path;
}


void fetchConfig() {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  http.begin(serverUrl("/api/config"));
  http.setTimeout(3000);

  if (http.GET() == 200) {
    StaticJsonDocument<256> doc;

    DeserializationError error = deserializeJson(doc, http.getString());

    if (!error) {
      thresholdValue = doc["threshold"] | 2000;
      alarmMode = String((const char*)(doc["alarmMode"] | "AUTO"));
      detectLogic = String((const char*)(doc["detectLogic"] | "BELOW"));
    }
  }

  http.end();
}



void sendTelemetry(int value) {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  http.begin(serverUrl("/api/telemetry"));
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(3000);

  String body = "{\"sensorValue\":" + String(value) + "}";
  int code = http.POST(body);

  if (code > 0) {
    Serial.printf("Telemetry terkirim. HTTP: %d\n", code);
  } else {
    Serial.printf("Gagal mengirim telemetry: %s\n", http.errorToString(code).c_str());
  }

  http.end();
}

void updateLed(int sensorValue) {
  bool fireDetected = (detectLogic == "ABOVE")
    ? (sensorValue > thresholdValue)
    : (sensorValue < thresholdValue);
  bool ledOn = false;

  if (alarmMode == "ON") {
    ledOn = true;
  } else if (alarmMode == "OFF") {
    ledOn = false;
  } else {
    ledOn = fireDetected; // AUTO
  }

  digitalWrite(LED_PIN, ledOn ? HIGH : LOW);
}

void setup() {
  Serial.begin(115200);
  pinMode(FLAME_SENSOR_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);

  connectWiFi();
  Serial.println("FLAMEGUARD ESP32 siap.");
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    digitalWrite(LED_PIN, LOW);
    connectWiFi();
  }

  unsigned long now = millis();
  int sensorValue = analogRead(FLAME_SENSOR_PIN);

  if (now - lastConfig >= CONFIG_INTERVAL) {
    lastConfig = now;
    fetchConfig();
  }

  updateLed(sensorValue);

  if (now - lastTelemetry >= TELEMETRY_INTERVAL) {
    lastTelemetry = now;
    sendTelemetry(sensorValue);

    Serial.print("Sensor: ");
    Serial.print(sensorValue);
    Serial.print(" | Threshold: ");
    Serial.print(thresholdValue);
    Serial.print(" | Mode: ");
    Serial.println(alarmMode);
  }

  delay(20);
}
