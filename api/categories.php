<?php
/**
 * API для работы с категориями
 */

require_once '../config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

switch ($method) {
    case 'GET':
        // Получить все категории со статистикой
        $stmt = $pdo->query("
            SELECT 
                c.*,
                COUNT(DISTINCT t.id) as topics_count,
                COUNT(p.id) as posts_count,
                MAX(p.created_at) as last_post_date
            FROM categories c
            LEFT JOIN topics t ON c.id = t.category_id
            LEFT JOIN posts p ON t.id = p.topic_id
            GROUP BY c.id
            ORDER BY c.sort_order, c.name
        ");
        $categories = $stmt->fetchAll();
        
        sendJSON(['categories' => $categories]);
        break;
        
    case 'PUT':
        // Обновить настройки категории (только для админов)
        $user = checkAdmin();
        $categoryId = $_GET['id'] ?? null;
        $data = getRequestData();
        
        if (!$categoryId) {
            sendJSON(['error' => 'Укажите ID категории'], 400);
        }
        
        $allowNewTopics = isset($data['allowNewTopics']) ? ($data['allowNewTopics'] ? 1 : 0) : null;
        
        if ($allowNewTopics !== null) {
            $stmt = $pdo->prepare("
                INSERT INTO category_settings (category_id, allow_new_topics)
                VALUES (?, ?)
                ON DUPLICATE KEY UPDATE allow_new_topics = ?
            ");
            $stmt->execute([$categoryId, $allowNewTopics, $allowNewTopics]);
        }
        
        sendJSON(['success' => true]);
        break;
}

sendJSON(['error' => 'Неверный запрос'], 400);
