<?php
/**
 * API для работы с темами
 */

require_once '../config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

switch ($method) {
    case 'GET':
        $topicId = $_GET['id'] ?? null;
        $categoryId = $_GET['category'] ?? null;
        
        if ($topicId) {
            // Получить конкретную тему с постами
            $stmt = $pdo->prepare("
                SELECT t.*, 
                       COUNT(p.id) as posts_count,
                       MAX(p.created_at) as last_post_date
                FROM topics t
                LEFT JOIN posts p ON t.id = p.topic_id
                WHERE t.id = ?
                GROUP BY t.id
            ");
            $stmt->execute([$topicId]);
            $topic = $stmt->fetch();
            
            if (!$topic) {
                sendJSON(['error' => 'Тема не найдена'], 404);
            }
            
            // Получить посты темы
            $stmt = $pdo->prepare("
                SELECT p.*, u.email
                FROM posts p
                LEFT JOIN users u ON p.author = u.username
                WHERE p.topic_id = ?
                ORDER BY p.post_number ASC
            ");
            $stmt->execute([$topicId]);
            $topic['posts'] = $stmt->fetchAll();
            
            // Увеличить счетчик просмотров
            $stmt = $pdo->prepare("UPDATE topics SET views = views + 1 WHERE id = ?");
            $stmt->execute([$topicId]);
            
            sendJSON($topic);
            
        } elseif ($categoryId) {
            // Получить все темы категории
            $stmt = $pdo->prepare("
                SELECT t.*, 
                       COUNT(p.id) as posts_count,
                       MAX(p.created_at) as last_post_date
                FROM topics t
                LEFT JOIN posts p ON t.id = p.topic_id
                WHERE t.category_id = ?
                GROUP BY t.id
                ORDER BY t.created_at DESC
            ");
            $stmt->execute([$categoryId]);
            $topics = $stmt->fetchAll();
            
            sendJSON(['topics' => $topics]);
            
        } else {
            sendJSON(['error' => 'Укажите ID темы или категории'], 400);
        }
        break;
        
    case 'POST':
        // Создать новую тему (только для админов)
        $user = checkAdmin();
        $data = getRequestData();
        
        $title = trim($data['title'] ?? '');
        $categoryId = $data['categoryId'] ?? '';
        $text = $data['text'] ?? '';
        
        if (empty($title) || empty($categoryId)) {
            sendJSON(['error' => 'Заполните название темы и выберите категорию'], 400);
        }
        
        // Проверка настроек категории
        $stmt = $pdo->prepare("SELECT allow_new_topics FROM category_settings WHERE category_id = ?");
        $stmt->execute([$categoryId]);
        $setting = $stmt->fetch();
        if ($setting && $setting['allow_new_topics'] == 0) {
            sendJSON(['error' => 'В этом разделе запрещено создание новых тем'], 403);
        }
        
        // Создание темы
        $stmt = $pdo->prepare("INSERT INTO topics (title, category_id, author, status) VALUES (?, ?, ?, 'pending')");
        $stmt->execute([$title, $categoryId, $user['username']]);
        $topicId = $pdo->lastInsertId();
        
        // Создание первого поста
        if (!empty($text)) {
            $stmt = $pdo->prepare("INSERT INTO posts (topic_id, author, text) VALUES (?, ?, ?)");
            $stmt->execute([$topicId, $user['username'], $text]);
        }
        
        sendJSON(['success' => true, 'topicId' => $topicId]);
        break;
        
    case 'PUT':
        // Обновить тему (закрыть/открыть, изменить статус)
        $user = checkAdmin();
        $topicId = $_GET['id'] ?? null;
        $data = getRequestData();
        
        if (!$topicId) {
            sendJSON(['error' => 'Укажите ID темы'], 400);
        }
        
        $updates = [];
        $params = [];
        
        if (isset($data['is_closed'])) {
            $updates[] = "is_closed = ?";
            $params[] = $data['is_closed'] ? 1 : 0;
        }
        
        if (isset($data['status'])) {
            $updates[] = "status = ?";
            $params[] = $data['status'];
        }
        
        if (empty($updates)) {
            sendJSON(['error' => 'Нет данных для обновления'], 400);
        }
        
        $params[] = $topicId;
        $sql = "UPDATE topics SET " . implode(', ', $updates) . " WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        
        sendJSON(['success' => true]);
        break;
        
    case 'DELETE':
        // Удалить тему (только для админов)
        $user = checkAdmin();
        $topicId = $_GET['id'] ?? null;
        
        if (!$topicId) {
            sendJSON(['error' => 'Укажите ID темы'], 400);
        }
        
        $stmt = $pdo->prepare("DELETE FROM topics WHERE id = ?");
        $stmt->execute([$topicId]);
        
        sendJSON(['success' => true]);
        break;
}

sendJSON(['error' => 'Неверный запрос'], 400);
