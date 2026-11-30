const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const state = {
  sensorValue: null,
  threshold: 2000,
  alarmMode: "AUTO",
  detectLogic: "BELOW",
  ledOn: false,
  fireDetected: false,
  lastSeen: null,
  source: null
};

const history = [];

function recalculateOutputs() {
  if (state.sensorValue !== null && Number.isFinite(state.sensorValue)) {
    state.fireDetected =
      state.detectLogic === "ABOVE"
        ? state.sensorValue > state.threshold
        : state.sensorValue < state.threshold;
  } else {
    state.fireDetected = false;
  }

  state.ledOn =
    state.alarmMode === "ON" ||
    (state.alarmMode === "AUTO" && state.fireDetected);
}

app.get("/", (req, res) => {
  res.send("FLAMEGUARD API is running");
});

app.get("/api/status", (req, res) => {
  const online = Boolean(
    state.lastSeen && Date.now() - state.lastSeen < 10000
  );

  recalculateOutputs();

  res.json({
    ...state,
    online,
    history
  });
});

app.get("/api/config", (req, res) => {
  res.json({
    threshold: state.threshold,
    alarmMode: state.alarmMode,
    detectLogic: state.detectLogic
  });
});

app.post("/api/telemetry", (req, res) => {
  const value = Number(req.body.sensorValue);

  if (!Number.isFinite(value) || value < 0 || value > 4095) {
    return res.status(400).json({
      error: "sensorValue harus berupa angka antara 0-4095"
    });
  }

  const source = req.body.source === "simulation" ? "simulation" : "esp32";

  state.sensorValue = Math.round(value);
  state.source = source;
  state.lastSeen = Date.now();
  recalculateOutputs();

  history.push({
    value: state.sensorValue,
    threshold: state.threshold,
    fireDetected: state.fireDetected,
    source,
    time: state.lastSeen
  });

  if (history.length > 60) history.shift();

  res.json({
    ok: true,
    ledOn: state.ledOn,
    fireDetected: state.fireDetected,
    source: state.source
  });
});

app.post("/api/config", (req, res) => {
  const { threshold, alarmMode, detectLogic } = req.body;

  if (threshold !== undefined) {
    const n = Number(threshold);

    if (!Number.isFinite(n) || n < 0 || n > 4095) {
      return res.status(400).json({
        error: "Threshold harus 0-4095"
      });
    }

    state.threshold = Math.round(n);
  }

  if (alarmMode !== undefined) {
    if (!["AUTO", "ON", "OFF"].includes(alarmMode)) {
      return res.status(400).json({
        error: "Mode tidak valid"
      });
    }

    state.alarmMode = alarmMode;
  }

  if (detectLogic !== undefined) {
    if (!["BELOW", "ABOVE"].includes(detectLogic)) {
      return res.status(400).json({
        error: "detectLogic harus BELOW atau ABOVE"
      });
    }

    state.detectLogic = detectLogic;
  }

  recalculateOutputs();

  res.json({
    ok: true,
    threshold: state.threshold,
    alarmMode: state.alarmMode,
    detectLogic: state.detectLogic,
    ledOn: state.ledOn,
    fireDetected: state.fireDetected
  });
});

app.post("/api/reset", (req, res) => {
  state.sensorValue = null;
  state.fireDetected = false;
  state.lastSeen = null;
  state.source = null;
  history.length = 0;
  recalculateOutputs();

  res.json({
    ok: true,
    ...state
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`FLAMEGUARD API berjalan di http://localhost:${PORT}`);
});
