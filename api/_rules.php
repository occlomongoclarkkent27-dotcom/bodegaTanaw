<?php
require_once __DIR__ . '/_auth.php';

// The stock-deduction rule is implemented in one transaction.
// FOR UPDATE prevents two requests from consuming the same stock simultaneously.
function pack_order(int $orderId, array $user): void {
    if ($user['role'] !== 'picker') json_out(['error' => 'Only the assigned picker can pack an order'], 403);
    $db = db();
    $db->beginTransaction();
    try {
        $s = $db->prepare('SELECT * FROM orders WHERE id = ? FOR UPDATE');
        $s->execute([$orderId]);
        $order = $s->fetch();

        if (!$order) {
            $db->rollBack();
            json_out(['error' => 'Order not found'], 404);
        }
        if ($user['role'] !== 'supervisor' && (int)$order['assigned_picker_id'] !== (int)$user['id']) {
            $db->rollBack();
            json_out(['error' => 'You can only pack orders assigned to you'], 403);
        }
        if ($order['status'] === 'packed') {
            $db->rollBack();
            json_out(['error' => 'This order is already packed; stock cannot be deducted again'], 409);
        }
        if ($order['status'] !== 'picking') {
            $db->rollBack();
            json_out(['error' => 'Only orders with picking status can be packed'], 409);
        }

        $lines = $db->prepare(
            'SELECT ol.item_id, ol.quantity, i.item_name, i.quantity AS stock
             FROM order_lines ol JOIN items i ON i.id = ol.item_id
             WHERE ol.order_id = ? ORDER BY i.id FOR UPDATE'
        );
        $lines->execute([$orderId]);
        $rows = $lines->fetchAll();
        if (!$rows) {
            $db->rollBack();
            json_out(['error' => 'Cannot pack an order with no order lines'], 409);
        }

        $shortages = [];
        foreach ($rows as $line) {
            if ((int)$line['stock'] < (int)$line['quantity']) {
                $shortages[] = [
                    'item' => $line['item_name'],
                    'required' => (int)$line['quantity'],
                    'available' => (int)$line['stock']
                ];
            }
        }
        if ($shortages) {
            $db->rollBack();
            json_out(['error' => 'Insufficient stock. No inventory was deducted.', 'shortages' => $shortages], 409);
        }

        $deduct = $db->prepare('UPDATE items SET quantity = quantity - ? WHERE id = ? AND quantity >= ?');
        foreach ($rows as $line) {
            $qty = (int)$line['quantity'];
            $deduct->execute([$qty, $line['item_id'], $qty]);
            if ($deduct->rowCount() !== 1) {
                throw new RuntimeException('Stock changed while packing; retry the request.');
            }
        }
        $db->prepare("UPDATE orders SET status = 'packed', packed_at = NOW() WHERE id = ?")
           ->execute([$orderId]);
        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        throw $e;
    }
}
