<?php
require __DIR__ . '/_auth.php';
$action = $_GET['action'] ?? '';
if ($action === 'me') json_out(['user' => require_login()]);
if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_out(['error' => 'Method not allowed'], 405);

if ($action === 'logout') {
    $_SESSION = [];
    session_destroy();
    json_out(['ok' => true]);
}
if ($action !== 'login') json_out(['error' => 'Use action=login or action=logout'], 400);

$in = json_in();
$username = input_string($in, 'username', 30);
$password = (string)($in['password'] ?? '');
$s = db()->prepare('SELECT id, name, username, password_hash, role FROM users WHERE username = ?');
$s->execute([$username]);
$u = $s->fetch();
if (!$u || !password_verify($password, $u['password_hash'])) {
    json_out(['error' => 'Invalid username or password'], 401);
}
session_regenerate_id(true);
unset($u['password_hash']);
$u['id'] = (int)$u['id'];
$_SESSION['user'] = $u;
json_out(['user' => $u]);
