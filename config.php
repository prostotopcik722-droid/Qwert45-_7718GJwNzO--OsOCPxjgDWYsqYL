<?php
/**
 * Конфигурация подключения к базе данных форума EZRP
 */

// Настройки подключения к базе данных
define('DB_HOST', 'localhost');
define('DB_NAME', 'prostouz_ezrp');
define('DB_USER', 'root'); // Замените на вашего пользователя БД
define('DB_PASS', ''); // Замените на ваш пароль БД
define('DB_CHARSET', 'utf8mb4');

// Настройки безопасности
define('SESSION_NAME', 'ezrp_forum_session');
define('SESSION_LIFETIME', 86400); // 24 часа

// Настройки CORS (если API используется с другого домена)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// Обработка preflight запросов
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

/**
 * Подключение к базе данных
 */
function getDB() {
    static $pdo = null;
    
    if ($pdo === null) {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ];
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            error_log("Database connection error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(['error' => 'Ошибка подключения к базе данных']);
            exit;
        }
    }
    
    return $pdo;
}

/**
 * Отправка JSON ответа
 */
function sendJSON($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Получение данных из запроса
 */
function getRequestData() {
    $input = file_get_contents('php://input');
    return json_decode($input, true) ?? [];
}

/**
 * Проверка авторизации
 */
function checkAuth() {
    session_start();
    if (!isset($_SESSION['user'])) {
        sendJSON(['error' => 'Требуется авторизация'], 401);
    }
    return $_SESSION['user'];
}

/**
 * Проверка прав администратора
 */
function checkAdmin() {
    $user = checkAuth();
    if (!$user['is_admin']) {
        sendJSON(['error' => 'Доступ запрещён. Требуются права администратора.'], 403);
    }
    return $user;
}
