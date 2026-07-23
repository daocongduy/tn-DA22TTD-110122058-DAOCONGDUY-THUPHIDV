<?php
$ch = curl_init('http://localhost/he-thong-thu-phi-mam-non/backend/api/auth/login');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['email' => 'admin@system.vn', 'password' => '123456']));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$token = json_decode(curl_exec($ch), true)['data']['token'];
curl_close($ch);

// GET settings
$ch = curl_init('http://localhost/he-thong-thu-phi-mam-non/backend/api/settings');
curl_setopt($ch, CURLOPT_HTTPHEADER, ["Authorization: Bearer $token"]);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$res = curl_exec($ch);
$j = json_decode($res, true);
echo "GET /settings: " . ($j['success'] ? 'OK' : 'FAIL - ' . $j['message']) . "\n";
if ($j['success']) foreach ($j['data'] as $k => $v) echo "  $k = $v\n";

// PUT settings
$ch = curl_init('http://localhost/he-thong-thu-phi-mam-non/backend/api/settings');
curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'PUT');
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['system_name' => 'KINDER TEST', 'email_notify' => '0']));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json', "Authorization: Bearer $token"]);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$res2 = curl_exec($ch);
$j2 = json_decode($res2, true);
echo "\nPUT /settings: " . ($j2['success'] ? 'OK - ' . $j2['message'] : 'FAIL - ' . $j2['message']) . "\n";
