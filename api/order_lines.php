<?php
require __DIR__ . '/_auth.php';
$user = require_login();
$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$orderId = isset($_GET['order_id']) ? (int)$_GET['order_id'] : 0;

function supervisor_editable_order(int $orderId): void {
    $s = db()->prepare("SELECT status FROM orders WHERE id=?");
    $s->execute([$orderId]);
    $o = $s->fetch();
    if (!$o) json_out(['error' => 'Order not found'], 404);
    if (!in_array($o['status'], ['pending','picking'], true)) json_out(['error' => 'Order lines cannot be changed after packing or cancellation'], 409);
}
switch ($method) {
    case 'GET':
        if (!$orderId) json_out(['error' => 'order_id is required'], 400);
        if ($user['role'] === 'picker') {
            $s = db()->prepare('SELECT id FROM orders WHERE id=? AND assigned_picker_id=?');
            $s->execute([$orderId,$user['id']]);
            if (!$s->fetch()) json_out(['error' => 'You can only view lines for your assigned orders'], 403);
        }
        $s = db()->prepare(
            'SELECT ol.*, i.item_name, i.quantity AS available_stock, b.aisle,b.rack,b.level
             FROM order_lines ol JOIN items i ON i.id=ol.item_id JOIN bins b ON b.id=i.bin_id
             WHERE ol.order_id=? ORDER BY b.aisle,b.rack,b.level'
        );
        $s->execute([$orderId]);
        json_out($s->fetchAll());
    case 'POST':
        require_role('supervisor');
        $in = json_in();
        $oid = positive_int($in['order_id'] ?? null, 'order_id');
        $itemId = positive_int($in['item_id'] ?? null, 'item_id');
        $qty = positive_int($in['quantity'] ?? null, 'quantity');
        supervisor_editable_order($oid);
        $item = db()->prepare('SELECT id FROM items WHERE id=?');
        $item->execute([$itemId]);
        if (!$item->fetch()) json_out(['error' => 'Item does not exist'], 422);
        try {
            db()->prepare('INSERT INTO order_lines (order_id,item_id,quantity) VALUES (?,?,?)')->execute([$oid,$itemId,$qty]);
        } catch (PDOException $e) {
            json_out(['error' => 'This item is already on the order, or the order/item is invalid'], 409);
        }
        json_out(['id' => (int)db()->lastInsertId()], 201);
    case 'PUT':
        require_role('supervisor');
        if (!$id) json_out(['error' => 'Missing id'], 400);
        $in = json_in();
        $qty = positive_int($in['quantity'] ?? null, 'quantity');
        $s = db()->prepare('SELECT order_id FROM order_lines WHERE id=?');
        $s->execute([$id]);
        $line = $s->fetch();
        if (!$line) json_out(['error' => 'Order line not found'], 404);
        supervisor_editable_order((int)$line['order_id']);
        db()->prepare('UPDATE order_lines SET quantity=? WHERE id=?')->execute([$qty,$id]);
        json_out(['ok' => true]);
    case 'DELETE':
        require_role('supervisor');
        if (!$id) json_out(['error' => 'Missing id'], 400);
        $s = db()->prepare('SELECT order_id FROM order_lines WHERE id=?');
        $s->execute([$id]);
        $line = $s->fetch();
        if (!$line) json_out(['error' => 'Order line not found'], 404);
        supervisor_editable_order((int)$line['order_id']);
        db()->prepare('DELETE FROM order_lines WHERE id=?')->execute([$id]);
        json_out(['ok' => true]);
    default: json_out(['error' => 'Method not allowed'], 405);
}
