<?php
// Alamat API Node.js otomatis mengikuti host tempat dashboard dibuka (localhost atau IP LAN server).
$rawHost = $_SERVER['HTTP_HOST'] ?? 'localhost';
$hostOnly = preg_replace('/:\d+$/', '', $rawHost);
$defaultApiUrl = 'http://' . ($hostOnly ?: 'localhost') . ':3000';

define('API_BASE_URL', getenv('FLAMEGUARD_API_URL') ?: $defaultApiUrl);
?>
