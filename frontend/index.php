<?php require_once __DIR__ . '/config.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FLAMEGUARD | IoT Fire Monitoring &amp; 3D Room Simulation</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/style.css?v=3">
  <script>
    window.FLAMEGUARD_API = <?php echo json_encode(API_BASE_URL); ?>;
  </script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js" defer></script>
  <script src="assets/js/room3d.js?v=2" defer></script>
  <script src="assets/js/dashboard.js?v=5" defer></script>
</head>
<body>
  <div class="ambient ambient-one"></div>
  <div class="ambient ambient-two"></div>

  <div class="app-shell">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">F</div>
        <div>
          <div class="brand-name">FLAMEGUARD</div>
          <div class="brand-caption">FIRE MONITORING SYSTEM</div>
        </div>
      </div>

      <div class="side-label">WORKSPACE</div>
      <a class="nav-item active" href="#overview"><span class="nav-icon">▦</span> Overview</a>
      <a class="nav-item" href="#room-simulation"><span class="nav-icon">◫</span> 3D Room Sim</a>
      <a class="nav-item" href="#controls"><span class="nav-icon">⚙</span> Device Control</a>
      <a class="nav-item" href="#sensor-chart"><span class="nav-icon">⌁</span> Sensor History</a>

      <div class="sidebar-bottom">
        <div class="device-mini">
          <div class="pulse-dot" id="side-device-dot"></div>
          <div>
            <strong>ESP32 DEVICE</strong>
            <small id="side-device-status">Checking connection...</small>
          </div>
        </div>
        <div class="sidebar-version">FLAMEGUARD v1.1 · 3D</div>
      </div>
    </aside>

    <main class="main-content" id="overview">
      <header class="topbar">
        <div>
          <div class="eyebrow">IOT MONITORING / OVERVIEW</div>
          <h1>Dashboard Overview</h1>
          <p class="subtitle">Pantau kondisi sensor api, simulasi ruangan 3D, dan kendalikan alarm secara langsung.</p>
        </div>
        <div class="topbar-right">
          <div class="connection-pill"><span class="pulse-dot" id="connection-dot"></span><span id="connection-text">CONNECTING</span></div>
          <div class="clock" id="clock">--:--:--</div>
        </div>
      </header>

      <section class="welcome-strip">
        <div>
          <div class="welcome-kicker">SYSTEM MONITORING</div>
          <h2>Fire Detection <span>Center</span></h2>
          <p>Sistem pemantauan Flame Sensor berbasis ESP32 terintegrasi simulasi ruangan 3D real-time.</p>
        </div>
        <div class="welcome-art" aria-hidden="true">
          <div class="orbit orbit-a"></div><div class="orbit orbit-b"></div>
          <div class="core-flame">♨</div>
        </div>
      </section>

      <section class="metrics-grid">
        <article class="metric-card sensor-card">
          <div class="card-top"><span class="metric-label">CURRENT SENSOR VALUE</span><span class="metric-icon cyan">⌁</span></div>
          <div class="metric-value" id="sensor-value">----</div>
          <div class="metric-foot"><span>Analog reading</span><span class="unit-tag">ADC / 4095</span></div>
          <div class="meter-track"><div class="meter-fill" id="sensor-meter"></div></div>
        </article>

        <article class="metric-card status-card" id="status-card">
          <div class="card-top"><span class="metric-label">FIRE DETECTION STATUS</span><span class="metric-icon green">◈</span></div>
          <div class="status-main"><span class="status-orb" id="status-orb"></span><span class="metric-status" id="fire-status">WAITING</span></div>
          <div class="metric-foot"><span id="status-description">Menunggu data sensor</span><span class="unit-tag">LIVE STATUS</span></div>
        </article>

        <article class="metric-card threshold-card">
          <div class="card-top"><span class="metric-label">ACTIVE THRESHOLD</span><span class="metric-icon purple">⌖</span></div>
          <div class="metric-value" id="threshold-value">2000</div>
          <div class="metric-foot"><span>Batas deteksi api</span><span class="unit-tag">ADJUSTABLE</span></div>
        </article>

        <article class="metric-card device-card">
          <div class="card-top"><span class="metric-label">DEVICE CONNECTION</span><span class="metric-icon orange">⌁</span></div>
          <div class="metric-status" id="device-status">OFFLINE</div>
          <div class="metric-foot"><span id="device-source-label">ESP32 via HTTP</span><span class="unit-tag" id="last-update">No data yet</span></div>
        </article>
      </section>

      <section class="panel room3d-panel" id="room-simulation">
        <div class="room3d-header">
          <div>
            <div class="eyebrow">DIGITAL TWIN / 3D ENVIRONMENT</div>
            <h3>Simulasi Tampilan Ruangan 3D</h3>
          </div>
          <div class="room3d-camera-bar">
            <button type="button" class="cam-btn active" data-cam="iso">Isometric</button>
            <button type="button" class="cam-btn" data-cam="top">Top View</button>
            <button type="button" class="cam-btn" data-cam="sensor">Sensor View</button>
            <button type="button" class="cam-btn" data-cam="reset">Reset</button>
          </div>
        </div>

        <div class="room3d-layout">
          <div class="room3d-viewport" id="room3d-container">
            <div class="room3d-hud">
              <div class="hud-chip">
                <span class="hud-label">SOURCE</span>
                <strong id="hud-source">WAITING</strong>
              </div>
              <div class="hud-chip">
                <span class="hud-label">SENSOR ADC</span>
                <strong id="hud-adc">----</strong>
              </div>
              <div class="hud-chip">
                <span class="hud-label">STATUS</span>
                <strong id="hud-status">WAITING</strong>
              </div>
              <div class="hud-chip">
                <span class="hud-label">ALARM LED</span>
                <strong id="hud-led">OFF</strong>
              </div>
            </div>
            <div class="room3d-hint">Drag untuk putar kamera · Scroll untuk zoom</div>
          </div>

          <div class="room3d-controls">
            <div class="sim-card">
              <div class="sim-title-row">
                <span class="eyebrow">SIMULATION CONTROL</span>
                <span class="sim-badge" id="sim-mode-badge">LIVE SYNC</span>
              </div>
              <p class="panel-description sim-desc">
                Ruangan 3D otomatis tersinkronisasi dengan sensor ESP32. Aktifkan mode simulasi untuk menguji deteksi api dan alarm secara interaktif tanpa perangkat fisik.
              </p>

              <div class="sim-toggle-row">
                <button type="button" class="sim-mode-btn selected" id="btn-live-sync">Live ESP32</button>
                <button type="button" class="sim-mode-btn" id="btn-sim-mode">Mode Simulasi</button>
              </div>

              <div class="sim-slider-box">
                <div class="sim-slider-head">
                  <span>Simulasi Nilai Sensor (ADC)</span>
                  <strong id="sim-adc-readout">3550</strong>
                </div>
                <input id="sim-adc-slider" class="threshold-slider" type="range" min="0" max="4095" value="3550" step="1">
                <div class="range-labels">
                  <span>0 (Api Dekat)</span>
                  <span>4095 (Aman)</span>
                </div>
              </div>

              <div class="sim-action-grid">
                <button type="button" class="sim-action-btn danger" id="btn-trigger-fire">🔥 Simulasi Api</button>
                <button type="button" class="sim-action-btn safe" id="btn-extinguish">💧 Padamkan Api</button>
              </div>

              <button type="button" class="sim-reset-btn" id="btn-reset-server">↺ Reset Telemetry Server</button>
            </div>

            <div class="sim-legend">
              <div class="legend-item"><span class="legend-dot cyan"></span><span>ESP32 + Flame Sensor (GPIO 36)</span></div>
              <div class="legend-item"><span class="legend-dot orange"></span><span>Titik Api &amp; Intensitas Cahaya</span></div>
              <div class="legend-item"><span class="legend-dot red"></span><span>Beacon Alarm / LED Indikator (GPIO 2)</span></div>
            </div>
          </div>
        </div>
      </section>

      <section class="content-grid" id="controls">
        <article class="panel threshold-panel">
          <div class="panel-heading">
            <div><div class="eyebrow">SENSOR CONFIGURATION</div><h3>Threshold &amp; Logic Control</h3></div>
            <span class="panel-symbol">⌖</span>
          </div>
          <p class="panel-description">Atur batas nilai sensor &amp; logika deteksi api agar sesuai dengan modul Flame Sensor Anda.</p>
          <div class="logic-buttons">
            <button type="button" class="logic-button selected" data-logic="BELOW">Api jika ADC &lt; Threshold</button>
            <button type="button" class="logic-button" data-logic="ABOVE">Api jika ADC &gt; Threshold</button>
          </div>
          <div class="threshold-readout"><strong id="threshold-big">2000</strong><span>ADC VALUE</span></div>
          <input id="threshold-slider" class="threshold-slider" type="range" min="0" max="4095" value="2000" step="1">
          <div class="range-labels"><span>0</span><span>4095</span></div>
          <div class="threshold-actions">
            <span id="threshold-feedback">Threshold tersimpan di server</span>
            <div class="threshold-btn-group">
              <button type="button" class="small-button secondary" id="calibrate-safe">Kalibrasi Aman</button>
              <button type="button" class="small-button" id="save-threshold">Apply</button>
            </div>
          </div>
        </article>

        <article class="panel alarm-panel">
          <div class="panel-heading">
            <div><div class="eyebrow">OUTPUT MANAGEMENT</div><h3>Alarm Control</h3></div>
            <span class="panel-symbol">◉</span>
          </div>
          <p class="panel-description">Pilih mode pengoperasian LED bawaan pada ESP32 dan beacon alarm di ruangan 3D.</p>
          <div class="led-visual" id="led-visual"><div class="led-halo"></div><div class="led-bulb">●</div><div class="led-caption" id="led-state">LED OFF</div></div>
          <div class="mode-buttons">
            <button class="mode-button selected" data-mode="AUTO">AUTO</button>
            <button class="mode-button" data-mode="ON">FORCE ON</button>
            <button class="mode-button" data-mode="OFF">FORCE OFF</button>
          </div>
          <div class="mode-note" id="mode-note">AUTO: LED menyala saat api terdeteksi.</div>
        </article>
      </section>

      <section class="panel chart-panel" id="sensor-chart">
        <div class="panel-heading">
          <div><div class="eyebrow">REAL-TIME TELEMETRY</div><h3>Sensor Activity</h3></div>
          <span class="live-tag"><span class="pulse-dot"></span> LIVE</span>
        </div>
        <div class="chart-wrap"><canvas id="sensorChart"></canvas></div>
        <div class="chart-footer"><span>Menampilkan maksimal 60 pembacaan terbaru + garis threshold</span><span>Refresh otomatis</span></div>
      </section>

      <footer class="footer"><span>© 2026 FLAMEGUARD IoT Monitoring System</span><span>ESP32 · Node.js · PHP · Three.js</span></footer>
    </main>
  </div>
</body>
</html>
