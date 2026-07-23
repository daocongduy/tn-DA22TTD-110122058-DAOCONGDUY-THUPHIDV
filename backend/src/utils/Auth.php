<?php
class Auth {
    private static $secret = 'fee_system_secret_2026';

    public static function generateToken($payload) {
        $header = base64_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $payload['exp'] = time() + 86400; // 24h
        $body = base64_encode(json_encode($payload));
        $sig = base64_encode(hash_hmac('sha256', "$header.$body", self::$secret, true));
        return "$header.$body.$sig";
    }

    public static function verifyToken($token) {
        $parts = explode('.', $token);
        if (count($parts) !== 3) return null;

        [$header, $body, $sig] = $parts;
        $expected = base64_encode(hash_hmac('sha256', "$header.$body", self::$secret, true));

        if (!hash_equals($expected, $sig)) return null;

        $payload = json_decode(base64_decode($body), true);
        if (!$payload || $payload['exp'] < time()) return null;

        return $payload;
    }

    public static function getUser() {
        $headers = getallheaders();
        $auth = $headers['Authorization'] ?? $headers['authorization'] ?? '';
        if (!str_starts_with($auth, 'Bearer ')) return null;
        return self::verifyToken(substr($auth, 7));
    }

    public static function require() {
        $user = self::getUser();
        if (!$user) {
            Response::error('Unauthorized', 401);
        }
        return $user;
    }
}
