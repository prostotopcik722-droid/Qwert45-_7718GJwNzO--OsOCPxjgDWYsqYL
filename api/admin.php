<?php
/**
 * API для административных функций
 */

require_once '../config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

switch ($method) {
    case 'POST':
        $action = $_GET['action'] ?? '';
        
        if ($action === 'add_admin') {
            // Добавить администратора
            $user = checkAdmin();
            $data = getRequestData();
            $username = trim($data['username'] ?? '');
            $confirmPassword = $data['confirmPassword'] ?? null;
            
            if (empty($username)) {
                sendJSON(['error' => 'Укажите имя пользователя'], 400);
            }

            // Если текущий админ = admin, требуем подтверждение паролем главного админа
            if (($user['username'] ?? '') === 'admin') {
                if ($confirmPassword === null || $confirmPassword === '') {
                    sendJSON(['error' => 'Введите пароль главного админа для подтверждения'], 400);
                }
                $stmt = $pdo->prepare("SELECT password FROM users WHERE username = 'admin' LIMIT 1");
                $stmt->execute();
                $row = $stmt->fetch();
                $adminPass = $row ? ($row['password'] ?? '') : '';
                // В продакшене: password_verify()
                if ($adminPass === '' || $adminPass !== $confirmPassword) {
                    sendJSON(['error' => 'Неверный пароль главного админа'], 401);
                }
            }
            
            // Проверка существования пользователя
            $stmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE username = ?");
            $stmt->execute([$username]);
            if ($stmt->fetchColumn() == 0) {
                sendJSON(['error' => 'Пользователь не найден'], 404);
            }
            
            // Добавление администратора
            $stmt = $pdo->prepare("INSERT INTO admins (username, added_by) VALUES (?, ?) ON DUPLICATE KEY UPDATE username = username");
            $stmt->execute([$username, $user['username']]);
            
            sendJSON(['success' => true]);
            
        } elseif ($action === 'remove_admin') {
            // Удалить администратора
            $user = checkAdmin();
            $data = getRequestData();
            $username = trim($data['username'] ?? '');
            
            if (empty($username)) {
                sendJSON(['error' => 'Укажите имя пользователя'], 400);
            }
            
            if ($username === $user['username']) {
                sendJSON(['error' => 'Нельзя удалить самого себя'], 400);
            }
            
            $stmt = $pdo->prepare("DELETE FROM admins WHERE username = ?");
            $stmt->execute([$username]);
            
            sendJSON(['success' => true]);
            
        } elseif ($action === 'block_user') {
            // Заблокировать пользователя
            $user = checkAdmin();
            $data = getRequestData();
            $username = trim($data['username'] ?? '');
            $reason = trim($data['reason'] ?? '');
            
            if (empty($username)) {
                sendJSON(['error' => 'Укажите имя пользователя'], 400);
            }
            
            $stmt = $pdo->prepare("INSERT INTO blocked_users (username, reason, blocked_by) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE reason = ?");
            $stmt->execute([$username, $reason, $user['username'], $reason]);
            
            sendJSON(['success' => true]);
            
        } elseif ($action === 'unblock_user') {
            // Разблокировать пользователя
            $user = checkAdmin();
            $data = getRequestData();
            $username = trim($data['username'] ?? '');
            
            if (empty($username)) {
                sendJSON(['error' => 'Укажите имя пользователя'], 400);
            }
            
            $stmt = $pdo->prepare("DELETE FROM blocked_users WHERE username = ?");
            $stmt->execute([$username]);
            
            sendJSON(['success' => true]);
        }
        break;
        
    case 'GET':
        $action = $_GET['action'] ?? '';
        
        if ($action === 'admins') {
            // Получить список администраторов
            checkAdmin();
            $stmt = $pdo->query("SELECT * FROM admins ORDER BY added_at DESC");
            sendJSON(['admins' => $stmt->fetchAll()]);
            
        } elseif ($action === 'blocked') {
            // Получить список заблокированных
            checkAdmin();
            $stmt = $pdo->query("SELECT * FROM blocked_users ORDER BY blocked_at DESC");
            sendJSON(['blocked' => $stmt->fetchAll()]);
            
        } elseif ($action === 'all_topics') {
            // Получить все темы (для админ-панели)
            checkAdmin();
            $stmt = $pdo->query("
                SELECT t.*, c.name as category_name
                FROM topics t
                LEFT JOIN categories c ON t.category_id = c.id
                ORDER BY t.created_at DESC
            ");
            sendJSON(['topics' => $stmt->fetchAll()]);
        }
        break;
}

sendJSON(['error' => 'Неверный запрос'], 400);
