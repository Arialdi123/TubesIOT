# FLAMEGUARD - IoT Fire Monitoring System

## Arsitektur
- ESP32 membaca Flame Sensor melalui AO pada GPIO 36.
- ESP32 mengirim telemetry ke Node.js melalui HTTP.
- ESP32 mengambil konfigurasi threshold dan mode alarm dari Node.js.
- PHP menampilkan dashboard dan JavaScript memanggil API Node.js.
- LED bawaan ESP32 menggunakan GPIO 2.

## 1. Jalankan backend
Buka terminal:
```bash
cd backend
npm install
npm start
```
Server berjalan pada port 3000.

## 2. Cari IP komputer
Di Windows jalankan:
```powershell
ipconfig
```
Cari IPv4 Address pada adapter Wi-Fi yang sedang digunakan, misalnya `192.168.1.10`.

## 3. Atur firmware ESP32
Buka `esp32/flameguard.ino`, lalu ubah:
- `WIFI_SSID`
- `WIFI_PASSWORD`
- `SERVER_IP` menjadi IPv4 komputer yang menjalankan Node.js.

ESP32 dan komputer server harus berada pada jaringan lokal yang sama. Jangan gunakan `localhost` pada `SERVER_IP`, karena localhost ESP32 berarti ESP32 itu sendiri.

Install library ArduinoJson melalui Library Manager Arduino IDE jika belum tersedia. Library WiFi dan HTTPClient sudah disertakan dalam paket ESP32 Arduino Core.

Upload sketch ke ESP32.

## 4. Jalankan PHP
Salin folder `frontend` ke:
`C:\xampp\htdocs\flameguard`

Pastikan Apache aktif di XAMPP, lalu buka:
`http://localhost/flameguard/`

Jika browser membuka dashboard dari komputer lain, ubah `API_BASE_URL` pada `frontend/config.php` menjadi:
`http://IP-KOMPUTER-SERVER:3000`

Jika firewall Windows meminta izin Node.js, izinkan akses pada jaringan Private. Jika tidak, buat inbound firewall rule untuk TCP port 3000 pada jaringan Private.

## 5. Tes API
Buka:
`http://localhost:3000/`
Harus muncul: `FLAMEGUARD API is running`

## Catatan penting
- Threshold awal 2000, sesuai rentang uji awal: sekitar 3518-3598 tanpa api dan 300-800 saat api terdeteksi.
- Logika deteksi: sensorValue < threshold.
- Mode AUTO: LED mengikuti hasil deteksi api.
- Mode ON: LED dipaksa menyala.
- Mode OFF: LED dipaksa mati.
- Backend versi awal menyimpan data di RAM. Riwayat akan kosong jika Node.js direstart.
- Dashboard memerlukan internet untuk memuat Chart.js dan Google Fonts dari CDN.
- Ini prototipe jaringan lokal untuk tugas kuliah, bukan sistem keselamatan kebakaran tersertifikasi.
