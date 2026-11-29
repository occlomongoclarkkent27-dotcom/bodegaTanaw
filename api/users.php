<?php
require __DIR__ . '/_auth.php';
$supervisor = require_role('supervisor');
$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

switch ($method) {
    case 'GET':
        json_out(db()->query("SELECT id,name,username,role,created_at FROM users ORDER BY role,name")->fetchAll());
    case 'POST':
        $in = json_in();
        $name = input_string($in, 'name', 100);
        $username = input_string($in, 'username', 30);
        $password = (string)($in['password'] ?? '');
        if (strlen($password) < 8) json_out(['error' => 'Password must be at least 8 characters'], 422);
        $role = $in['role'] ?? 'picker';
        if (!in_array($role, ['supervisor','picker'], true)) json_out(['error' => 'Invalid role'], 422);
        $s = db()->prepare('SELECT COUNT(*) FROM users WHERE username=?');
        $s->execute([$username]);
        if ((int)$s->fetchColumn()) json_out(['error' => 'Username already exists'], 409);
        db()->prepare('INSERT INTO users (name,username,password_hash,role) VALUES (?,?,?,?)')
            ->execute([$name,$username,password_hash($password, PASSWORD_DEFAULT),$role]);
        json_out(['id' => (int)db()->lastInsertId()], 201);
    case 'PUT':
        if (!$id) json_out(['error' => 'Missing id'], 400);
        $in = json_in();
        $name = input_string($in, 'name', 100);
        $s = db()->prepare('SELECT role FROM users WHERE id=?');
        $s->execute([$id]);
        $target = $s->fetch();
        if (!$target) json_out(['error' => 'User not found'], 404);
        if ($target['role'] === 'supervisor' && $id !== (int)$supervisor['id'])
            json_out(['error' => 'You cannot edit another supervisor account'], 403);
        $password = (string)($in['password'] ?? '');
        if ($password !== '') {
            if (strlen($password) < 8) json_out(['error' => 'Password must be at least 8 characters'], 422);
            db()->prepare('UPDATE users SET name=?,password_hash=? WHERE id=?')
                ->execute([$name,password_hash($password, PASSWORD_DEFAULT),$id]);
        } else {
            db()->prepare('UPDATE users SET name=? WHERE id=?')->execute([$name,$id]);
        }
        json_out(['ok' => true]);
    case 'DELETE':
        if (!$id) json_out(['error' => 'Missing id'], 400);
        if ($id === (int)$supervisor['id']) json_out(['error' => 'You cannot delete your own logged-in account'], 409);
        $s = db()->prepare("DELETE FROM users WHERE id=? AND role='picker'");
        $s->execute([$id]);
        if (!$s->rowCount()) json_out(['error' => 'Picker not found; supervisor accounts cannot be deleted here'], 409);
        json_out(['ok' => true]);
    default:
        json_out(['error' => 'Method not allowed'], 405);
}
