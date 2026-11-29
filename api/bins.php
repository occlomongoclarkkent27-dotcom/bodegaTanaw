<?php
require __DIR__ . '/_auth.php';
$user = require_login();
$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

switch ($method) {
    case 'GET':
        json_out(db()->query('SELECT * FROM bins ORDER BY aisle, rack, level')->fetchAll());
    case 'POST':
        require_role('supervisor');
        $in = json_in();
        $aisle = input_string($in, 'aisle', 20);
        $rack = input_string($in, 'rack', 20);
        $level = input_string($in, 'level', 20);
        $s = db()->prepare('SELECT COUNT(*) FROM bins WHERE aisle=? AND rack=? AND level=?');
        $s->execute([$aisle, $rack, $level]);
        if ((int)$s->fetchColumn()) json_out(['error' => 'That bin location already exists'], 409);
        db()->prepare('INSERT INTO bins (aisle,rack,level) VALUES (?,?,?)')->execute([$aisle,$rack,$level]);
        json_out(['id' => (int)db()->lastInsertId()], 201);
    case 'PUT':
        require_role('supervisor');
        if (!$id) json_out(['error' => 'Missing id'], 400);
        $in = json_in();
        $aisle = input_string($in, 'aisle', 20);
        $rack = input_string($in, 'rack', 20);
        $level = input_string($in, 'level', 20);
        $s = db()->prepare('SELECT COUNT(*) FROM bins WHERE aisle=? AND rack=? AND level=? AND id<>?');
        $s->execute([$aisle,$rack,$level,$id]);
        if ((int)$s->fetchColumn()) json_out(['error' => 'That bin location already exists'], 409);
        db()->prepare('UPDATE bins SET aisle=?,rack=?,level=? WHERE id=?')->execute([$aisle,$rack,$level,$id]);
        json_out(['ok' => true]);
    case 'DELETE':
        require_role('supervisor');
        if (!$id) json_out(['error' => 'Missing id'], 400);
        try { db()->prepare('DELETE FROM bins WHERE id=?')->execute([$id]); }
        catch (PDOException $e) { json_out(['error' => 'Cannot delete a bin that still contains items'], 409); }
        json_out(['ok' => true]);
    default: json_out(['error' => 'Method not allowed'], 405);
}
