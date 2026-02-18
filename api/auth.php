<?php
/**
 * API для авторизации и регистрации
 */

require_once '../config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

switch ($method) {
    case 'POST':
        $action = $_GET['action'] ?? '';
        
        if ($action === 'login') {
            // Вход
            $data = getRequestData();
            $login = $data['login'] ?? '';
            $password = $data['password'] ?? '';
            
            if (empty($login) || empty($password)) {
                sendJSON(['error' => 'Заполните все поля'], 400);
            }
            
            // Проверка блокировки
            $stmt = $pdo->prepare("SELECT * FROM blocked_users WHERE username = ?");
            $stmt->execute([$login]);
            if ($stmt->fetch()) {
                sendJSON(['error' => 'Этот пользователь заблокирован'], 403);
            }
            
            // Поиск пользователя по username или email
            $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ? OR email = ?");
            $stmt->execute([$login, $login]);
            $user = $stmt->fetch();
            
            if (!$user || $user['password'] !== $password) {
                // В продакшене используйте password_verify() для хешированных паролей
                sendJSON(['error' => 'Неверный логин или пароль'], 401);
            }
            
            // Проверка прав администратора
            $stmt = $pdo->prepare("SELECT COUNT(*) FROM admins WHERE username = ?");
            $stmt->execute([$user['username']]);
            $isAdmin = $stmt->fetchColumn() > 0 || $user['is_admin'] == 1;
            
            session_start();
            $_SESSION['user'] = [
                'username' => $user['username'],
                'email' => $user['email'],
                'is_admin' => $isAdmin
            ];
            
            sendJSON([
                'success' => true,
                'user' => [
                    'username' => $user['username'],
                    'email' => $user['email'],
                    'is_admin' => $isAdmin
                ]
            ]);
            
        } elseif ($action === 'register') {
            // Регистрация
            $data = getRequestData();
            $username = trim($data['username'] ?? '');
            $email = trim($data['email'] ?? '');
            $password = $data['password'] ?? '';
            $staticId = trim($data['staticId'] ?? '');
            
            if (empty($username) || empty($email) || empty($password)) {
                sendJSON(['error' => 'Заполните все обязательные поля'], 400);
            }
            
            // Проверка существования пользователя
            $stmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE username = ? OR email = ?");
            $stmt->execute([$username, $email]);
            if ($stmt->fetchColumn() > 0) {
                sendJSON(['error' => 'Пользователь с таким именем или email уже существует'], 409);
            }
            
            // Создание пользователя
            $stmt = $pdo->prepare("INSERT INTO users (username, email, password, static_id) VALUES (?, ?, ?, ?)");
            $stmt->execute([$username, $email, $password, $staticId]);
            
            // Автоматический вход после регистрации
            session_start();
            $_SESSION['user'] = [
                'username' => $username,
                'email' => $email,
                'is_admin' => false
            ];
            
            sendJSON([
                'success' => true,
                'user' => [
                    'username' => $username,
                    'email' => $email,
                    'is_admin' => false
                ]
            ]);
            
        } elseif ($action === 'logout') {
            // Выход
            session_start();
            session_destroy();
            sendJSON(['success' => true]);
        }
        break;
        
    case 'GET':
        // Проверка текущей сессии
        session_start();
        if (isset($_SESSION['user'])) {
            sendJSON(['user' => $_SESSION['user']]);
        } else {
            sendJSON(['user' => null]);
        }
        break;
}

sendJSON(['error' => 'Неверный запрос'], 400);
