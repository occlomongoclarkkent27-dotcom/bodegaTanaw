<?php
// api/order_actions.php
// Picker actions: ?action=start (Mark as picked)  and  ?action=pack (Mark as packed).
// Every rule is checked HERE in PHP, because anyone can call the API without using React.

require_once __DIR__ . '/_db.php';
require_once __DIR__ . '/_auth.php';

header('Content-Type: application/json');

// A small exception type: the message and HTTP code we want to send back.
class OAError extends Exception {}
function oa_fail($code, $msg) { throw new OAError($msg, $code); }

// ---- ADAPTER: finds your existing database and login helpers -------------------------
// If you get "could not find ..." below, open _db.php / _auth.php and add your helper's name.
function oa_pdo() {
    foreach (['db', 'get_db', 'getDb', 'pdo', 'get_pdo', 'db_connect', 'connect_db'] as $fn) {
        if (function_exists($fn)) { return $fn(); }
    }
    if (isset($GLOBALS['pdo']) && $GLOBALS['pdo'] instanceof PDO) { return $GLOBALS['pdo']; }
    oa_fail(500, 'order_actions.php could not find your PDO helper. Add its name to oa_pdo().');
}
function oa_user_id() {
    if (session_status() === PHP_SESSION_NONE) { session_start(); }
    foreach (['user', 'auth_user', 'current_user'] as $k) {
        if (isset($_SESSION[$k]['id'])) { return (int)$_SESSION[$k]['id']; }
    }
    foreach (['user_id', 'id', 'uid'] as $k) {
        if (isset($_SESSION[$k])) { return (int)$_SESSION[$k]; }
    }
    return 0;
}
// ----------------------------------------------------------------------------------------

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') { oa_fail(405, 'Method not allowed'); }

    $action  = $_GET['action'] ?? '';
    $orderId = (int)($_GET['id'] ?? 0);
    if (!in_array($action, ['start', 'pack'], true) || $orderId <= 0) {
        oa_fail(400, 'Use action=start or action=pack together with an order id');
    }

    $pdo = oa_pdo();
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // 1) Who is calling? Read the role from the database, not from anything the browser sent.
    $uid = oa_user_id();
    if ($uid <= 0) { oa_fail(401, 'Please log in first'); }
    $st = $pdo->prepare('SELECT id, role FROM users WHERE id = ?');
    $st->execute([$uid]);
    $user = $st->fetch(PDO::FETCH_ASSOC);
    if (!$user) { oa_fail(401, 'Please log in first'); }
    if ($user['role'] !== 'picker') { oa_fail(403, 'Only pickers can do this'); }

    // Everything below happens in ONE transaction: either all of it is saved, or none of it.
    $pdo->beginTransaction();

    // 2) Lock the order row so two quick clicks cannot both run at the same time.
    $st = $pdo->prepare('SELECT id, order_number, assigned_picker_id, status FROM orders WHERE id = ? FOR UPDATE');
    $st->execute([$orderId]);
    $order = $st->fetch(PDO::FETCH_ASSOC);
    if (!$order) { oa_fail(404, 'Order not found'); }

    // 3) The order must belong to this picker.
    if ((int)$order['assigned_picker_id'] !== (int)$user['id']) {
        oa_fail(403, 'This order is not assigned to you');
    }

    if ($action === 'start') {
        // Mark as picked: pending -> picking (no stock change)
        if ($order['status'] === 'picking') {
            $pdo->commit();
            echo json_encode(['success' => true, 'status' => 'picking', 'message' => 'Order is already marked as picking']);
            exit;
        }
        if ($order['status'] !== 'pending') { oa_fail(409, 'Only a pending order can be started'); }
        $pdo->prepare("UPDATE orders SET status = 'picking' WHERE id = ?")->execute([$orderId]);
        $pdo->commit();
        echo json_encode(['success' => true, 'status' => 'picking', 'message' => 'Order marked as picking']);
        exit;
    }

    // action === 'pack'
    // 4) Status rules: never pack twice, never pack a cancelled order, and it must be in picking.
    if ($order['status'] === 'packed')    { oa_fail(409, 'This order is already packed. Stock was not deducted again.'); }
    if ($order['status'] === 'cancelled') { oa_fail(409, 'A cancelled order cannot be packed'); }
    if ($order['status'] !== 'picking')   { oa_fail(409, 'Mark the order as picked before packing it'); }

    $st = $pdo->prepare('SELECT item_id, quantity FROM order_lines WHERE order_id = ?');
    $st->execute([$orderId]);
    $lines = $st->fetchAll(PDO::FETCH_ASSOC);
    if (!$lines) { oa_fail(409, 'This order has no items'); }

    // 5) Check stock for EVERY line first (locking each item row), then deduct.
    $check = $pdo->prepare('SELECT item_name, quantity FROM items WHERE id = ? FOR UPDATE');
    foreach ($lines as $l) {
        $check->execute([(int)$l['item_id']]);
        $item = $check->fetch(PDO::FETCH_ASSOC);
        if (!$item) { oa_fail(409, 'An item on this order no longer exists'); }
        if ((int)$item['quantity'] < (int)$l['quantity']) {
            oa_fail(409, 'Not enough stock for ' . $item['item_name'] . ' (need ' . (int)$l['quantity'] . ', have ' . (int)$item['quantity'] . ')');
        }
    }
    // The "AND quantity >= ?" is a second safety net: it can never take stock below zero.
    $deduct = $pdo->prepare('UPDATE items SET quantity = quantity - ? WHERE id = ? AND quantity >= ?');
    foreach ($lines as $l) {
        $deduct->execute([(int)$l['quantity'], (int)$l['item_id'], (int)$l['quantity']]);
        if ($deduct->rowCount() !== 1) { oa_fail(409, 'Stock changed while packing. Please try again.'); }
    }

    // 6) Mark packed in the same transaction as the deduction.
    $pdo->prepare("UPDATE orders SET status = 'packed', packed_at = NOW() WHERE id = ?")->execute([$orderId]);
    $pdo->commit();
    echo json_encode(['success' => true, 'status' => 'packed', 'message' => 'Order packed and stock deducted']);

} catch (OAError $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) { $pdo->rollBack(); }
    http_response_code($e->getCode() ?: 400);
    echo json_encode(['error' => $e->getMessage()]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) { $pdo->rollBack(); }
    http_response_code(500);
    echo json_encode(['error' => 'Server error: ' . $e->getMessage()]);
}