# API для форума EZRP

## Установка

### 1. Настройка базы данных

1. Откройте phpMyAdmin
2. Выберите базу данных `prostouz_ezrp`
3. Перейдите на вкладку "Импорт"
4. Загрузите файл `database.sql`
5. Нажмите "Вперёд"

### 2. Настройка подключения

Откройте файл `config.php` и измените параметры подключения:

```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'prostouz_ezrp');
define('DB_USER', 'ваш_пользователь'); // Замените на вашего пользователя БД
define('DB_PASS', 'ваш_пароль'); // Замените на ваш пароль БД
```

### 3. Подключение API к фронтенду

Добавьте в HTML файлы перед закрывающим тегом `</body>`:

```html
<script src="api_client.js"></script>
```

## Структура API

### Авторизация (`api/auth.php`)

- `POST /api/auth.php?action=login` - Вход
- `POST /api/auth.php?action=register` - Регистрация
- `POST /api/auth.php?action=logout` - Выход
- `GET /api/auth.php` - Получить текущего пользователя

### Темы (`api/topics.php`)

- `GET /api/topics.php?id={topicId}` - Получить тему с постами
- `GET /api/topics.php?category={categoryId}` - Получить темы категории
- `POST /api/topics.php` - Создать тему (только админы)
- `PUT /api/topics.php?id={topicId}` - Обновить тему (закрыть/открыть)
- `DELETE /api/topics.php?id={topicId}` - Удалить тему (только админы)

### Посты (`api/posts.php`)

- `POST /api/posts.php` - Создать пост (только админы)
- `PUT /api/posts.php?id={postId}` - Обновить пост
- `DELETE /api/posts.php?id={postId}` - Удалить пост

### Категории (`api/categories.php`)

- `GET /api/categories.php` - Получить все категории со статистикой
- `PUT /api/categories.php?id={categoryId}` - Обновить настройки категории

### Админ-панель (`api/admin.php`)

- `POST /api/admin.php?action=add_admin` - Добавить администратора
- `POST /api/admin.php?action=remove_admin` - Удалить администратора
- `POST /api/admin.php?action=block_user` - Заблокировать пользователя
- `POST /api/admin.php?action=unblock_user` - Разблокировать пользователя
- `GET /api/admin.php?action=admins` - Получить список администраторов
- `GET /api/admin.php?action=blocked` - Получить список заблокированных
- `GET /api/admin.php?action=all_topics` - Получить все темы

### Аватары (`api/avatars.php`)

- `GET /api/avatars.php?username={username}` - Получить аватар
- `POST /api/avatars.php` - Сохранить аватар
- `DELETE /api/avatars.php?username={username}` - Удалить аватар

## Примеры использования

### JavaScript (с использованием api_client.js)

```javascript
// Вход
try {
  const result = await window.apiLogin('admin', 'OsOCPxjgDWYsqYL');
  console.log('Вход выполнен:', result.user);
} catch (error) {
  console.error('Ошибка входа:', error.message);
}

// Регистрация
try {
  const result = await window.apiRegister('username', 'email@example.com', 'password', '12345');
  console.log('Регистрация успешна:', result.user);
} catch (error) {
  console.error('Ошибка регистрации:', error.message);
}

// Получить темы категории
const result = await window.apiGetTopicsByCategory('server1');
console.log('Темы:', result.topics);

// Создать тему
const topic = await window.apiCreateTopic('Название темы', 'server1', 'Текст первого поста');
console.log('Тема создана:', topic.topicId);

// Создать пост
await window.apiCreatePost(topic.topicId, 'Текст ответа');
```

### Прямые HTTP запросы

```javascript
// Вход
fetch('api/auth.php?action=login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    login: 'admin',
    password: 'OsOCPxjgDWYsqYL'
  })
})
.then(res => res.json())
.then(data => console.log(data));
```

## Сессии

API использует PHP сессии для хранения информации о текущем пользователе. Убедитесь, что:

1. В PHP включена поддержка сессий
2. В запросах используется `credentials: 'include'` для передачи cookies
3. Путь к сессиям доступен для записи

## Безопасность

⚠️ **ВАЖНО**: В текущей реализации пароли хранятся в открытом виде. Для продакшена:

1. Используйте хеширование паролей (bcrypt, argon2)
2. Включите HTTPS
3. Добавьте защиту от CSRF
4. Ограничьте частоту запросов (rate limiting)
5. Используйте prepared statements (уже реализовано)

Пример хеширования пароля:

```php
// При регистрации
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

// При входе
if (password_verify($password, $user['password'])) {
    // Пароль верный
}
```

## Обработка ошибок

Все API endpoints возвращают JSON в формате:

```json
{
  "error": "Текст ошибки"
}
```

При успехе:

```json
{
  "success": true,
  "data": {...}
}
```

Коды HTTP:
- `200` - Успех
- `400` - Неверный запрос
- `401` - Требуется авторизация
- `403` - Доступ запрещён
- `404` - Не найдено
- `500` - Ошибка сервера

## Тестирование

Для тестирования API можно использовать:

1. **Postman** - для ручного тестирования
2. **curl** - для командной строки
3. **JavaScript fetch** - в консоли браузера

Пример curl:

```bash
curl -X POST http://localhost/api/auth.php?action=login \
  -H "Content-Type: application/json" \
  -d '{"login":"admin","password":"OsOCPxjgDWYsqYL"}' \
  -c cookies.txt
```
