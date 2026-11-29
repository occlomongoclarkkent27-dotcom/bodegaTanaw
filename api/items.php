<?php
require __DIR__ . '/_auth.php';
$user = require_login();
$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

function item_values(array $in): array {
    $name = input_string($in, 'item_name', 120);
    $description = input_string($in, 'description', 255, false);
    $quantity = filter_var($in['quantity'] ?? null, FILTER_VALIDATE_INT);
    if ($quantity === false || $quantity < 0) json_out(['error' => 'quantity must be zero or a positive whole number'], 422);
    $binId = positive_int($in['bin_id'] ?? null, 'bin_id');
    $s = db()->prepare('SELECT COUNT(*) FROM bins WHERE id=?');
    $s->execute([$binId]);
    if (!(int)$s->fetchColumn()) json_out(['error' => 'Selected bin does not exist'], 422);
    return [$name, $description === '' ? null : $description, $quantity, $binId];
}
switch ($method) {
    case 'GET':
        json_out(db()->query('SELECT i.*, b.aisle,b.rack,b.level FROM items i JOIN bins b ON b.id=i.bin_id ORDER BY b.aisle,b.rack,b.level,i.item_name')->fetchAll());
    case 'POST':
        require_role('supervisor');
        [$name,$description,$quantity,$binId] = item_values(json_in());
        db()->prepare('INSERT INTO items (item_name,description,quantity,bin_id) VALUES (?,?,?,?)')->execute([$name,$description,$quantity,$binId]);
        json_out(['id' => (int)db()->lastInsertId()], 201);
    case 'PUT':
        require_role('supervisor');
        if (!$id) json_out(['error' => 'Missing id'], 400);
        [$name,$description,$quantity,$binId] = item_values(json_in());
        db()->prepare('UPDATE items SET item_name=?,description=?,quantity=?,bin_id=? WHERE id=?')->execute([$name,$description,$quantity,$binId,$id]);
        json_out(['ok' => true]);
    case 'DELETE':
        require_role('supervisor');
        if (!$id) json_out(['error' => 'Missing id'], 400);
        try { db()->prepare('DELETE FROM items WHERE id=?')->execute([$id]); }
        catch (PDOException $e) { json_out(['error' => 'Cannot delete an item used in an order'], 409); }
        json_out(['ok' => true]);
    default: json_out(['error' => 'Method not allowed'], 405);
}
