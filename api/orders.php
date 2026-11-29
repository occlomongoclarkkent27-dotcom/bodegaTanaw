<?php
require __DIR__ . '/_rules.php';
$user = require_login();
$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

switch ($method) {
    case 'GET':
        if ($user['role'] === 'supervisor') {
            json_out(db()->query(
                'SELECT o.*, u.name AS picker_name FROM orders o LEFT JOIN users u ON u.id=o.assigned_picker_id ORDER BY o.created_at DESC'
            )->fetchAll());
        }
        $s = db()->prepare('SELECT o.*, u.name AS picker_name FROM orders o LEFT JOIN users u ON u.id=o.assigned_picker_id WHERE o.assigned_picker_id=? ORDER BY o.created_at DESC');
        $s->execute([$user['id']]);
        json_out($s->fetchAll());
    case 'POST':
        require_role('supervisor');
        $in = json_in();
        $number = input_string($in, 'order_number', 30);
        $pickerId = positive_int($in['assigned_picker_id'] ?? null, 'assigned_picker_id');
        $p = db()->prepare("SELECT id FROM users WHERE id=? AND role='picker'");
        $p->execute([$pickerId]);
        if (!$p->fetch()) json_out(['error' => 'Assigned user must be a picker'], 422);
        $dupe = db()->prepare('SELECT COUNT(*) FROM orders WHERE order_number=?');
        $dupe->execute([$number]);
        if ((int)$dupe->fetchColumn()) json_out(['error' => 'Order number already exists'], 409);
        db()->prepare("INSERT INTO orders (order_number,assigned_picker_id,status) VALUES (?,?, 'pending')")->execute([$number,$pickerId]);
        json_out(['id' => (int)db()->lastInsertId()], 201);
    case 'PUT':
        if (!$id) json_out(['error' => 'Missing id'], 400);
        $in = json_in();
        $action = $in['action'] ?? '';
        if ($action === 'pack') {
            pack_order($id, $user);
            json_out(['ok' => true, 'message' => 'Order packed and stock deducted once']);
        }
        require_role('supervisor');
        if ($action === 'assign') {
            $pickerId = positive_int($in['assigned_picker_id'] ?? null, 'assigned_picker_id');
            $p = db()->prepare("SELECT id FROM users WHERE id=? AND role='picker'");
            $p->execute([$pickerId]);
            if (!$p->fetch()) json_out(['error' => 'Assigned user must be a picker'], 422);
            $s = db()->prepare("UPDATE orders SET assigned_picker_id=? WHERE id=? AND status IN ('pending','picking')");
            $s->execute([$pickerId,$id]);
            if (!$s->rowCount()) json_out(['error' => 'Order not found or can no longer be reassigned'], 409);
            json_out(['ok' => true]);
        }
        if ($action === 'start') {
            $s = db()->prepare("UPDATE orders SET status='picking' WHERE id=? AND status='pending'");
            $s->execute([$id]);
            if (!$s->rowCount()) json_out(['error' => 'Only pending orders can be started'], 409);
            json_out(['ok' => true]);
        }
        if ($action === 'cancel') {
            $s = db()->prepare("UPDATE orders SET status='cancelled' WHERE id=? AND status IN ('pending','picking')");
            $s->execute([$id]);
            if (!$s->rowCount()) json_out(['error' => 'Order cannot be cancelled in its current state'], 409);
            json_out(['ok' => true]);
        }
        json_out(['error' => 'action must be pack, assign, start, or cancel'], 422);
    case 'DELETE':
        require_role('supervisor');
        if (!$id) json_out(['error' => 'Missing id'], 400);
        $s = db()->prepare("DELETE FROM orders WHERE id=? AND status IN ('pending','cancelled')");
        $s->execute([$id]);
        if (!$s->rowCount()) json_out(['error' => 'Only pending or cancelled orders without active picking can be deleted'], 409);
        json_out(['ok' => true]);
    default: json_out(['error' => 'Method not allowed'], 405);
}
