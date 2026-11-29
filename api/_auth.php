<?php
require_once __DIR__ . '/_db.php';

session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'path' => '/']);
if (session_status() !== PHP_SESSION_ACTIVE) session_start();

function current_user(): ?array { return $_SESSION['user'] ?? null; }
function require_login(): array {
    $u = current_user();
    if (!$u) json_out(['error' => 'Please log in first'], 401);
    return $u;
}
function require_role(string $role): array {
    $u = require_login();
    if ($u['role'] !== $role) json_out(['error' => 'You are not allowed to perform this action'], 403);
    return $u;
}
function input_string(array $in, string $key, int $max, bool $required = true): string {
    $v = trim((string)($in[$key] ?? ''));
    if ($required && $v === '') json_out(['error' => "$key is required"], 422);
    if (mb_strlen($v) > $max) json_out(['error' => "$key must be at most $max characters"], 422);
    return $v;
}
function positive_int($value, string $label): int {
    if (filter_var($value, FILTER_VALIDATE_INT) === false || (int)$value < 1)
        json_out(['error' => "$label must be a positive whole number"], 422);
    return (int)$value;
}
