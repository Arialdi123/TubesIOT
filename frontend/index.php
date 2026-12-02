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
  <link rel="stylesheet" href="assets/css/style.css?v=7">
  <script>
    window.FLAMEGUARD_API = <?php echo json_encode(API_BASE_URL); ?>;
  </script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js" defer></script>
  <script src="assets/js/room3d.js?v=5" defer></script>
  <script src="assets/js/dashboard.js?v=9" defer></script>
</head>
<body>
  <div class="sidebar-backdrop" id="sidebar-backdrop"></div>

  <div class="app-shell">
    <aside class="sidebar" id="sidebar">
      <div class="brand-row">
        <div class="brand">
          <div class="brand-mark" aria-hidden="true">
            <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2c1.5 3.2 4.5 5 4.5 9a4.5 4.5 0 1 1-9 0c0-2.1 1-3.9 2.2-5.3.3 1.4 1.2 2.3 2.3 2.3 0-2-.5-4-0-6Z"/>
            </svg>
          </div>
          <div>
            <div class="brand-name">FLAMEGUARD</div>
            <div class="brand-caption">FIRE MONITORING</div>
          </div>
        </div>
        <button type="button" class="sidebar-close-btn" id="sidebar-close-btn" aria-label="Tutup menu">
          <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M18 6 6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <div class="side-label">WORKSPACE</div>
      <nav class="side-nav" aria-label="Navigasi Dashboard">
        <a class="nav-item active" href="#overview">
          <span class="nav-icon" aria-hidden="true">
            <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1.5"/>
              <rect x="14" y="3" width="7" height="7" rx="1.5"/>
              <rect x="3" y="14" width="7" height="7" rx="1.5"/>
              <rect x="14" y="14" width="7" height="7" rx="1.5"/>
            </svg>
          </span>
          <span>Overview</span>
        </a>
        <a class="nav-item" href="#room-simulation">
          <span class="nav-icon" aria-hidden="true">
            <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 3 3.5 7.5 12 12l8.5-4.5L12 3Z"/>
              <path d="M3.5 7.5V16.5L12 21l8.5-4.5V7.5"/>
              <path d="M12 12v9"/>
            </svg>
          </span>
          <span>3D Room Sim</span>
        </a>
        <a class="nav-item" href="#controls">
          <span class="nav-icon" aria-hidden="true">
            <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <line x1="4" y1="7" x2="20" y2="7"/>
              <circle cx="9" cy="7" r="2.5" fill="currentColor"/>
              <line x1="4" y1="17" x2="20" y2="17"/>
              <circle cx="15" cy="17" r="2.5" fill="currentColor"/>
            </svg>
          </span>
          <span>Device Control</span>
        </a>
        <a class="nav-item" href="#sensor-chart">
          <span class="nav-icon" aria-hidden="true">
            <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 12h4l3-7 4 14 3-7h4"/>
            </svg>
          </span>
          <span>Sensor History</span>
        </a>
      </nav>
    </aside>

    <main class="main-content" id="overview">
      <header class="topbar">
        <div class="topbar-left">
          <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Buka menu navigasi">
            <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M4 7h16M4 12h16M4 17h16"/>
            </svg>
          </button>
          <div>
            <h1>Fire Detection Center</h1>
            <p class="subtitle">Pemantauan Flame Sensor ESP32, digital twin ruangan 3D, dan kendali alarm real-time.</p>
          </div>
        </div>
        <div class="topbar-right">
          <div class="connection-pill">
            <span class="pulse-dot" id="connection-dot"></span>
            <span id="connection-text">CONNECTING</span>
          </div>
          <div class="clock" id="clock">--:--:--</div>
        </div>
      </header>

      <section class="metrics-grid" aria-label="Ringkasan Metrik Sensor">
        <article class="metric-card sensor-card">
          <div class="card-top">
            <span class="metric-label">SENSOR VALUE</span>
            <span class="metric-icon accent" aria-hidden="true">
              <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 12h4l3-7 4 14 3-7h4"/>
              </svg>
            </span>
          </div>
          <div class="metric-value" id="sensor-value">----</div>
          <div class="metric-foot"><span>Pembacaan analog</span><span class="unit-tag">ADC / 4095</span></div>
          <div class="meter-track"><div class="meter-fill" id="sensor-meter"></div></div>
        </article>

        <article class="metric-card status-card" id="status-card">
          <div class="card-top">
            <span class="metric-label">DETECTION STATUS</span>
            <span class="metric-icon safe" aria-hidden="true">
              <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>
              </svg>
            </span>
          </div>
          <div class="status-main">
            <span class="status-orb" id="status-orb"></span>
            <span class="metric-status" id="fire-status">WAITING</span>
          </div>
          <div class="metric-foot"><span id="status-description">Menunggu data sensor</span><span class="unit-tag">LIVE</span></div>
        </article>

        <article class="metric-card threshold-card">
          <div class="card-top">
            <span class="metric-label">ACTIVE THRESHOLD</span>
            <span class="metric-icon warm" aria-hidden="true">
              <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="7"/>
                <path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>
              </svg>
            </span>
          </div>
          <div class="metric-value" id="threshold-value">2000</div>
          <div class="metric-foot"><span>Batas deteksi api</span><span class="unit-tag">ADJUSTABLE</span></div>
        </article>

        <article class="metric-card device-card">
          <div class="card-top">
            <span class="metric-label">DEVICE CONNECTION</span>
            <span class="metric-icon alert" aria-hidden="true">
              <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12.55a11 11 0 0 1 14.08 0"/>
                <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
                <circle cx="12" cy="20" r="1" fill="currentColor"/>
              </svg>
            </span>
          </div>
          <div class="metric-status" id="device-status">OFFLINE</div>
          <div class="metric-foot"><span id="device-source-label">ESP32 via HTTP</span><span class="unit-tag" id="last-update">No data yet</span></div>
        </article>
      </section>

      <section class="panel room3d-panel" id="room-simulation">
        <div class="room3d-header">
          <div>
            <div class="eyebrow">DIGITAL TWIN / 3D ENVIRONMENT</div>
            <h3>Simulasi Ruangan 3D</h3>
          </div>
          <div class="room3d-camera-bar" role="group" aria-label="Preset Kamera 3D">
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
            <div class="room3d-hint">Drag untuk putar · Scroll untuk zoom</div>
          </div>

          <div class="room3d-controls">
            <div class="sim-card">
              <div class="sim-title-row">
                <span class="eyebrow">SIMULATION CONTROL</span>
                <span class="sim-badge" id="sim-mode-badge">LIVE SYNC</span>
              </div>
              <p class="panel-description sim-desc">
                Ruangan 3D tersinkronisasi dengan sensor ESP32. Aktifkan mode simulasi untuk menguji deteksi api tanpa perangkat fisik.
              </p>

              <div class="sim-toggle-row">
                <button type="button" class="sim-mode-btn selected" id="btn-live-sync">Live ESP32</button>
                <button type="button" class="sim-mode-btn" id="btn-sim-mode">Mode Simulasi</button>
              </div>

              <div class="sim-slider-box">
                <div class="sim-slider-head">
                  <span>Nilai Sensor Simulasi (ADC)</span>
                  <strong id="sim-adc-readout">3550</strong>
                </div>
                <input id="sim-adc-slider" class="threshold-slider" type="range" min="0" max="4095" value="3550" step="1" aria-label="Slider nilai ADC simulasi">
                <div class="range-labels">
                  <span id="sim-range-low">0 (Api Dekat)</span>
                  <span id="sim-range-high">4095 (Aman)</span>
                </div>
              </div>

              <div class="sim-action-grid">
                <button type="button" class="sim-action-btn danger" id="btn-trigger-fire">
                  <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M12 2c1.5 3.2 4.5 5 4.5 9a4.5 4.5 0 1 1-9 0c0-2.1 1-3.9 2.2-5.3.3 1.4 1.2 2.3 2.3 2.3 0-2-.5-4-0-6Z"/>
                  </svg>
                  <span>Simulasi Api</span>
                </button>
                <button type="button" class="sim-action-btn safe" id="btn-extinguish">
                  <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M12 2.5 6.5 9.5A6.5 6.5 0 1 0 17.5 9.5L12 2.5Z"/>
                  </svg>
                  <span>Padamkan Api</span>
                </button>
              </div>

              <button type="button" class="sim-reset-btn" id="btn-reset-server">
                <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
                  <path d="M3 3v5h5"/>
                </svg>
                <span>Reset Telemetry Server</span>
              </button>
            </div>

            <div class="sim-legend">
              <div class="legend-item"><span class="legend-dot accent"></span><span>ESP32 + Flame Sensor (GPIO 36)</span></div>
              <div class="legend-item"><span class="legend-dot orange"></span><span>Titik Api &amp; Intensitas Cahaya</span></div>
              <div class="legend-item"><span class="legend-dot red"></span><span>Beacon Alarm / LED Indikator (GPIO 2)</span></div>
            </div>
          </div>
        </div>
      </section>

      <section class="content-grid" id="controls">
        <article class="panel threshold-panel">
          <div class="panel-heading">
            <div>
              <div class="eyebrow">SENSOR CONFIGURATION</div>
              <h3>Threshold &amp; Logic Control</h3>
            </div>
            <span class="panel-symbol" aria-hidden="true">
              <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="7"/>
                <path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>
              </svg>
            </span>
          </div>
          <p class="panel-description">Atur batas nilai sensor &amp; logika deteksi api agar sesuai dengan modul Flame Sensor Anda.</p>
          <div class="logic-buttons">
            <button type="button" class="logic-button selected" data-logic="BELOW">Api jika ADC &lt; Threshold</button>
            <button type="button" class="logic-button" data-logic="ABOVE">Api jika ADC &gt; Threshold</button>
          </div>
          <div class="threshold-readout"><strong id="threshold-big">2000</strong><span>ADC VALUE</span></div>
          <input id="threshold-slider" class="threshold-slider" type="range" min="0" max="4095" value="2000" step="1" aria-label="Slider threshold sensor">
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
            <div>
              <div class="eyebrow">OUTPUT MANAGEMENT</div>
              <h3>Alarm Control</h3>
            </div>
            <span class="panel-symbol" aria-hidden="true">
              <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
              </svg>
            </span>
          </div>
          <p class="panel-description">Pilih mode pengoperasian LED bawaan pada ESP32 dan beacon alarm di ruangan 3D.</p>
          <div class="led-visual" id="led-visual">
            <div class="led-halo"></div>
            <div class="led-bulb" aria-hidden="true"></div>
            <div class="led-caption" id="led-state">LED OFF</div>
          </div>
          <div class="mode-buttons">
            <button type="button" class="mode-button selected" data-mode="AUTO">AUTO</button>
            <button type="button" class="mode-button" data-mode="ON">FORCE ON</button>
            <button type="button" class="mode-button" data-mode="OFF">FORCE OFF</button>
          </div>
          <div class="mode-note" id="mode-note">AUTO: LED menyala saat api terdeteksi.</div>
          <div class="sound-row">
            <span class="sound-status" id="sound-status">Suara Alarm: Aktif</span>
            <button type="button" class="small-button secondary" id="btn-sound-toggle">Mute Suara</button>
          </div>
        </article>
      </section>

      <section class="panel chart-panel" id="sensor-chart">
        <div class="panel-heading">
          <div>
            <div class="eyebrow">REAL-TIME TELEMETRY</div>
            <h3>Sensor Activity</h3>
          </div>
          <span class="live-tag"><span class="pulse-dot"></span> LIVE</span>
        </div>
        <div class="chart-wrap"><canvas id="sensorChart"></canvas></div>
        <div class="chart-footer"><span>Menampilkan maksimal 60 pembacaan terbaru + garis threshold</span><span>Refresh otomatis</span></div>
      </section>

      <footer class="footer"><span>© 2026 FLAMEGUARD IoT Monitoring System</span><span>ESP32 · Node.js · PHP · Three.js</span></footer>
    </main>
  </div>

  <div id="toast-container" class="toast-container" aria-live="polite" aria-atomic="true"></div>
</body>
</html>
