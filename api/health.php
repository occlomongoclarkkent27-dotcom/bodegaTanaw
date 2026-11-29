<?php
require __DIR__ . '/_db.php';
try {
    db()->query('SELECT 1');
    json_out(['api' => 'ok', 'db' => 'ok', 'php' => PHP_VERSION, 'time' => date('c')]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    json_out(['api' => 'ok', 'db' => 'error', 'php' => PHP_VERSION], 500);
}
