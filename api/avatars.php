<?php
/**
 * API для работы с аватарами
 */

require_once '../config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

switch ($method) {
    case 'GET':
        // Получить аватар пользователя
        $username = $_GET['username'] ?? null;
        
        if (!$username) {
            sendJSON(['error' => 'Укажите имя пользователя'], 400);
        }
        
        $stmt = $pdo->prepare("SELECT avatar_data FROM avatars WHERE username = ?");
        $stmt->execute([$username]);
        $avatar = $stmt->fetch();
        
        if ($avatar) {
            sendJSON(['avatar' => $avatar['avatar_data']]);
        } else {
            sendJSON(['avatar' => null]);
        }
        break;
        
    case 'POST':
        // Сохранить аватар
        $user = checkAuth();
        $data = getRequestData();
        
        $avatarData = $data['avatar'] ?? '';
        
        if (empty($avatarData)) {
            sendJSON(['error' => 'Данные аватара не переданы'], 400);
        }
        
        $stmt = $pdo->prepare("
            INSERT INTO avatars (username, avatar_data)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE avatar_data = ?
        ");
        $stmt->execute([$user['username'], $avatarData, $avatarData]);
        
        sendJSON(['success' => true]);
        break;
        
    case 'DELETE':
        // Удалить аватар
        $user = checkAuth();
        $username = $_GET['username'] ?? $user['username'];
        
        // Можно удалять только свой аватар (или админ может удалить любой)
        if ($username !== $user['username'] && !$user['is_admin']) {
            sendJSON(['error' => 'Доступ запрещён'], 403);
        }
        
        $stmt = $pdo->prepare("DELETE FROM avatars WHERE username = ?");
        $stmt->execute([$username]);
        
        sendJSON(['success' => true]);
        break;
}

sendJSON(['error' => 'Неверный запрос'], 400);
