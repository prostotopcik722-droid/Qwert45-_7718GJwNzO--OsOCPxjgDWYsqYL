<?php
/**
 * API для работы с постами
 */

require_once '../config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

switch ($method) {
    case 'POST':
        // Создать пост (только для админов)
        $user = checkAdmin();
        $data = getRequestData();
        
        $topicId = $data['topicId'] ?? null;
        $text = trim($data['text'] ?? '');
        
        if (!$topicId || empty($text)) {
            sendJSON(['error' => 'Заполните все поля'], 400);
        }
        
        // Проверка, закрыта ли тема
        $stmt = $pdo->prepare("SELECT is_closed FROM topics WHERE id = ?");
        $stmt->execute([$topicId]);
        $topic = $stmt->fetch();
        
        if (!$topic) {
            sendJSON(['error' => 'Тема не найдена'], 404);
        }
        
        if ($topic['is_closed']) {
            sendJSON(['error' => 'Тема закрыта, новые ответы запрещены'], 403);
        }
        
        // Создание поста
        $stmt = $pdo->prepare("INSERT INTO posts (topic_id, author, text) VALUES (?, ?, ?)");
        $stmt->execute([$topicId, $user['username'], $text]);
        
        sendJSON(['success' => true, 'postId' => $pdo->lastInsertId()]);
        break;
        
    case 'PUT':
        // Обновить пост
        $user = checkAdmin();
        $postId = $_GET['id'] ?? null;
        $data = getRequestData();
        
        if (!$postId) {
            sendJSON(['error' => 'Укажите ID поста'], 400);
        }
        
        $text = trim($data['text'] ?? '');
        if (empty($text)) {
            sendJSON(['error' => 'Текст поста не может быть пустым'], 400);
        }
        
        $stmt = $pdo->prepare("UPDATE posts SET text = ? WHERE id = ?");
        $stmt->execute([$text, $postId]);
        
        sendJSON(['success' => true]);
        break;
        
    case 'DELETE':
        // Удалить пост
        $user = checkAdmin();
        $postId = $_GET['id'] ?? null;
        
        if (!$postId) {
            sendJSON(['error' => 'Укажите ID поста'], 400);
        }
        
        $stmt = $pdo->prepare("DELETE FROM posts WHERE id = ?");
        $stmt->execute([$postId]);
        
        sendJSON(['success' => true]);
        break;
}

sendJSON(['error' => 'Неверный запрос'], 400);
