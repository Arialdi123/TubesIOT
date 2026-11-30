/* ==========================================
   FLAMEGUARD - DASHBOARD JAVASCRIPT
   Backend: Node.js Express
   API Port: 3000
========================================== */

const API = window.FLAMEGUARD_API || "http://localhost:3000";
const $ = (id) => document.getElementById(id);

let chart = null;
let currentThreshold = 2000;
let selectedMode = "AUTO";
let selectedLogic = "BELOW";
let lastSensorValue = null;
let isEditingThreshold = false;

// Simulation state
let simModeEnabled = false;
let simValue = 3550;
let simTimer = null;
let lastSimSend = 0;

// ==========================================
// INITIALIZE CHART
// ==========================================

function initChart() {
  const canvas = $("sensorChart");
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: [],
      datasets: [
        {
          label: "Sensor Value (ADC)",
          data: [],
          borderColor: "#8c4a20",
          backgroundColor: "rgba(184, 107, 53, 0.14)",
          borderWidth: 2,
          fill: true,
          tension: 0.38,
          pointRadius: 0,
          pointHoverRadius: 4
        },
        {
          label: "Threshold",
          data: [],
          borderColor: "rgba(201, 66, 52, 0.85)",
          borderWidth: 1.5,
          borderDash: [6, 5],
          fill: false,
          pointRadius: 0,
          tension: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: {
          display: true,
          labels: {
            color: "#6c503f",
            boxWidth: 12,
            font: { size: 11 }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: "#7d604e",
            maxTicksLimit: 7
          }
        },
        y: {
          min: 0,
          max: 4095,
          grid: { color: "rgba(104, 70, 48, 0.09)" },
          ticks: { color: "#7d604e" }
        }
      }
    }
  });
}

// ==========================================
// CONNECTION STATUS
// ==========================================

function setConnection(online, source) {
  const connectionText = $("connection-text");
  const connectionDot = $("connection-dot");
  const sideStatus = $("side-device-status");
  const sideDot = $("side-device-dot");
  const deviceStatus = $("device-status");
  const sourceLabel = $("device-source-label");

  const isSim = online && source === "simulation";

  if (connectionText) {
    connectionText.textContent = !online
      ? "DEVICE OFFLINE"
      : isSim
        ? "SIMULATION ACTIVE"
        : "DEVICE ONLINE";
  }

  if (connectionDot) {
    connectionDot.classList.toggle("offline", !online);
  }

  if (sideDot) {
    sideDot.classList.toggle("offline", !online);
  }

  if (sideStatus) {
    sideStatus.textContent = !online
      ? "Waiting for device"
      : isSim
        ? "3D Simulation active"
        : "Connected to server";
  }

  if (deviceStatus) {
    deviceStatus.textContent = !online ? "OFFLINE" : isSim ? "SIMULATED" : "ONLINE";
    deviceStatus.classList.toggle("offline-text", !online);
  }

  if (sourceLabel) {
    sourceLabel.textContent = isSim ? "3D Room Simulation" : "ESP32 via HTTP";
  }
}

// ==========================================
// UPDATE SENSOR CHART
// ==========================================

function updateChart(history) {
  if (!chart || !Array.isArray(history)) return;

  chart.data.labels = history.map((item) =>
    new Date(item.time).toLocaleTimeString("id-ID")
  );
  chart.data.datasets[0].data = history.map((item) => Number(item.value));
  chart.data.datasets[1].data = history.map(() => currentThreshold);
  chart.update("none");
}

// ==========================================
// UPDATE 3D HUD
// ==========================================

function updateRoomHud(data, validValue) {
  const hudSource = $("hud-source");
  const hudAdc = $("hud-adc");
  const hudStatus = $("hud-status");
  const hudLed = $("hud-led");

  if (hudSource) {
    if (!data.online) {
      hudSource.textContent = "OFFLINE";
      hudSource.className = "";
    } else if (data.source === "simulation") {
      hudSource.textContent = "SIMULATION";
      hudSource.className = "hud-sim";
    } else {
      hudSource.textContent = "ESP32 LIVE";
      hudSource.className = "hud-live";
    }
  }

  if (hudAdc) {
    hudAdc.textContent = validValue ? Number(data.sensorValue) : "----";
  }

  if (hudStatus) {
    if (!validValue) {
      hudStatus.textContent = "WAITING";
      hudStatus.className = "";
    } else if (data.fireDetected) {
      hudStatus.textContent = "BAHAYA";
      hudStatus.className = "hud-danger";
    } else {
      hudStatus.textContent = "AMAN";
      hudStatus.className = "hud-safe";
    }
  }

  if (hudLed) {
    hudLed.textContent = data.ledOn ? "ON" : "OFF";
    hudLed.className = data.ledOn ? "hud-warn" : "";
  }
}

// ==========================================
// RENDER SENSOR DATA
// ==========================================

function renderState(data) {
  const value = data.sensorValue;
  const validValue =
    value !== null && value !== undefined && Number.isFinite(Number(value));

  lastSensorValue = validValue ? Number(value) : null;
  setConnection(Boolean(data.online), data.source);

  if ($("sensor-value")) {
    $("sensor-value").textContent = validValue ? lastSensorValue : "----";
  }

  if ($("sensor-meter")) {
    $("sensor-meter").style.width = validValue
      ? `${(Number(value) / 4095) * 100}%`
      : "0%";
  }

  if (data.threshold !== undefined) {
    currentThreshold = Number(data.threshold);

    if ($("threshold-value")) {
      $("threshold-value").textContent = currentThreshold;
    }

    if (!isEditingThreshold) {
      if ($("threshold-big")) {
        $("threshold-big").textContent = currentThreshold;
      }
      if ($("threshold-slider")) {
        $("threshold-slider").value = currentThreshold;
      }
    }
  }

  const fire = Boolean(data.fireDetected);

  if ($("fire-status")) {
    $("fire-status").textContent = !validValue
      ? "WAITING"
      : fire
        ? "BAHAYA"
        : "AMAN";
  }

  if ($("status-card")) {
    $("status-card").classList.toggle("danger", fire);
  }

  if ($("status-description")) {
    $("status-description").textContent = !validValue
      ? "Menunggu data sensor"
      : fire
        ? "Indikasi api terdeteksi"
        : "Tidak ada indikasi api";
  }

  selectedMode = data.alarmMode || "AUTO";
  document.querySelectorAll(".mode-button").forEach((button) => {
    button.classList.toggle("selected", button.dataset.mode === selectedMode);
  });

  selectedLogic = data.detectLogic || "BELOW";
  document.querySelectorAll(".logic-button").forEach((button) => {
    button.classList.toggle("selected", button.dataset.logic === selectedLogic);
  });

  const ledOn = Boolean(data.ledOn);
  if ($("led-state")) {
    $("led-state").textContent = ledOn ? "LED ON" : "LED OFF";
  }
  if ($("led-visual")) {
    $("led-visual").classList.toggle("led-on", ledOn);
  }

  if ($("mode-note")) {
    $("mode-note").textContent =
      selectedMode === "AUTO"
        ? "AUTO: LED menyala saat api terdeteksi."
        : selectedMode === "ON"
          ? "FORCE ON: LED dipaksa menyala."
          : "FORCE OFF: LED dipaksa mati.";
  }

  if ($("last-update")) {
    $("last-update").textContent = data.lastSeen
      ? new Date(data.lastSeen).toLocaleTimeString("id-ID")
      : "No data yet";
  }

  updateChart(data.history);
  updateRoomHud(data, validValue);

  if (window.FlameguardRoom3D) {
    window.FlameguardRoom3D.updateState(data);
  }
}

// ==========================================
// FETCH DATA FROM NODE.JS
// ==========================================

async function fetchState() {
  try {
    const response = await fetch(`${API}/api/status`, {
      method: "GET",
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    renderState(data);
  } catch (error) {
    console.error("FETCH STATE ERROR:", error);
    setConnection(false, null);
  }
}

// ==========================================
// SIMULATION MODE HELPERS
// ==========================================

async function sendSimulationTelemetry(value) {
  try {
    const response = await fetch(`${API}/api/telemetry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sensorValue: Number(value),
        source: "simulation"
      })
    });

    if (response.ok) {
      await fetchState();
    }
  } catch (error) {
    console.error("SIMULATION TELEMETRY ERROR:", error);
  }
}

function setSimulationMode(enabled) {
  simModeEnabled = enabled;

  const btnLive = $("btn-live-sync");
  const btnSim = $("btn-sim-mode");
  const badge = $("sim-mode-badge");

  if (btnLive) btnLive.classList.toggle("selected", !enabled);
  if (btnSim) btnSim.classList.toggle("selected", enabled);
  if (badge) {
    badge.textContent = enabled ? "SIMULATION" : "LIVE SYNC";
    badge.classList.toggle("active-sim", enabled);
  }

  if (simTimer) {
    clearInterval(simTimer);
    simTimer = null;
  }

  if (enabled) {
    sendSimulationTelemetry(simValue);
    simTimer = setInterval(() => {
      if (simModeEnabled) {
        sendSimulationTelemetry(simValue);
      }
    }, 900);
  }
}

function setSimulatedAdc(val) {
  simValue = Math.max(0, Math.min(4095, Math.round(Number(val))));
  if ($("sim-adc-slider")) $("sim-adc-slider").value = simValue;
  if ($("sim-adc-readout")) $("sim-adc-readout").textContent = simValue;
}

async function resetServerTelemetry() {
  setSimulationMode(false);
  try {
    await fetch(`${API}/api/reset`, { method: "POST" });
    await fetchState();
  } catch (error) {
    console.error("RESET ERROR:", error);
  }
}

// ==========================================
// SAVE SENSOR THRESHOLD
// ==========================================

async function saveThreshold() {
  const slider = $("threshold-slider");
  if (!slider) return;

  const threshold = Number(slider.value);
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 4095) {
    alert("Threshold harus berada antara 0-4095");
    return;
  }

  if ($("threshold-feedback")) {
    $("threshold-feedback").textContent = "Menyimpan...";
  }

  try {
    const response = await fetch(`${API}/api/config`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ threshold })
    });

    if (!response.ok) {
      throw new Error(`Gagal menyimpan threshold: ${response.status}`);
    }

    const result = await response.json();
    currentThreshold = result.threshold;
    isEditingThreshold = false;

    if ($("threshold-feedback")) {
      $("threshold-feedback").textContent = "Threshold berhasil diterapkan";
    }
    if ($("threshold-value")) {
      $("threshold-value").textContent = result.threshold;
    }
    if ($("threshold-big")) {
      $("threshold-big").textContent = result.threshold;
    }

    await fetchState();
  } catch (error) {
    console.error("THRESHOLD ERROR:", error);
    if ($("threshold-feedback")) {
      $("threshold-feedback").textContent = "Gagal menyimpan threshold";
    }
  }
}

async function setDetectLogic(logic) {
  if (!["BELOW", "ABOVE"].includes(logic)) return;
  try {
    const response = await fetch(`${API}/api/config`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ detectLogic: logic })
    });
    if (response.ok) {
      selectedLogic = logic;
      await fetchState();
    }
  } catch (error) {
    console.error("LOGIC ERROR:", error);
  }
}

async function calibrateSafeBaseline() {
  if (lastSensorValue === null) {
    alert("Belum ada data sensor untuk dikalibrasi.");
    return;
  }

  let newThreshold;
  if (selectedLogic === "ABOVE") {
    newThreshold = Math.min(4095, Math.round(lastSensorValue + 300));
  } else {
    newThreshold =
      lastSensorValue > 100
        ? Math.round(lastSensorValue * 0.5)
        : Math.max(0, Math.round(lastSensorValue - 20));
  }

  if ($("threshold-slider")) $("threshold-slider").value = newThreshold;
  if ($("threshold-big")) $("threshold-big").textContent = newThreshold;
  isEditingThreshold = false;
  await saveThreshold();
}

// ==========================================
// ALARM CONTROL
// ==========================================

async function setAlarmMode(mode) {
  if (!["AUTO", "ON", "OFF"].includes(mode)) return;

  try {
    const response = await fetch(`${API}/api/config`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alarmMode: mode })
    });

    if (!response.ok) {
      throw new Error(`Gagal mengubah alarm: ${response.status}`);
    }

    selectedMode = mode;
    await fetchState();
  } catch (error) {
    console.error("ALARM CONTROL ERROR:", error);
    alert("Gagal mengubah alarm. Periksa koneksi Node.js.");
  }
}

// ==========================================
// DIGITAL CLOCK
// ==========================================

function updateClock() {
  if ($("clock")) {
    $("clock").textContent = new Date().toLocaleTimeString("id-ID");
  }
}

// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  initChart();

  if (window.FlameguardRoom3D) {
    window.FlameguardRoom3D.init("room3d-container");
  }

  // Sidebar active highlight
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));
      item.classList.add("active");
    });
  });

  // Camera presets
  document.querySelectorAll(".cam-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cam-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (window.FlameguardRoom3D) {
        window.FlameguardRoom3D.setCameraPreset(btn.dataset.cam);
      }
    });
  });

  // Simulation controls
  if ($("btn-live-sync")) {
    $("btn-live-sync").addEventListener("click", () => setSimulationMode(false));
  }
  if ($("btn-sim-mode")) {
    $("btn-sim-mode").addEventListener("click", () => setSimulationMode(true));
  }
  if ($("btn-trigger-fire")) {
    $("btn-trigger-fire").addEventListener("click", () => {
      setSimulatedAdc(420);
      setSimulationMode(true);
    });
  }
  if ($("btn-extinguish")) {
    $("btn-extinguish").addEventListener("click", () => {
      setSimulatedAdc(3550);
      setSimulationMode(true);
    });
  }
  if ($("btn-reset-server")) {
    $("btn-reset-server").addEventListener("click", resetServerTelemetry);
  }
  if ($("sim-adc-slider")) {
    $("sim-adc-slider").addEventListener("input", (event) => {
      setSimulatedAdc(event.target.value);
      const now = Date.now();
      if (!simModeEnabled) {
        setSimulationMode(true);
      } else if (now - lastSimSend > 180) {
        lastSimSend = now;
        sendSimulationTelemetry(simValue);
      }
    });
    $("sim-adc-slider").addEventListener("change", (event) => {
      setSimulatedAdc(event.target.value);
      if (!simModeEnabled) {
        setSimulationMode(true);
      } else {
        sendSimulationTelemetry(simValue);
      }
    });
  }

  // Threshold controls
  if ($("save-threshold")) {
    $("save-threshold").addEventListener("click", saveThreshold);
  }

  if ($("threshold-slider")) {
    $("threshold-slider").addEventListener("input", (event) => {
      isEditingThreshold = true;
      if ($("threshold-big")) {
        $("threshold-big").textContent = event.target.value;
      }
      if ($("threshold-feedback")) {
        $("threshold-feedback").textContent = "Klik Apply untuk menyimpan ke server";
      }
    });
  }

  // Detection logic & calibration
  document.querySelectorAll(".logic-button").forEach((button) => {
    button.addEventListener("click", () => {
      setDetectLogic(button.dataset.logic);
    });
  });

  if ($("calibrate-safe")) {
    $("calibrate-safe").addEventListener("click", calibrateSafeBaseline);
  }

  // Alarm buttons
  document.querySelectorAll(".mode-button").forEach((button) => {
    button.addEventListener("click", () => {
      setAlarmMode(button.dataset.mode);
    });
  });

  updateClock();
  fetchState();
  setInterval(fetchState, 400);
  setInterval(updateClock, 1000);
});
