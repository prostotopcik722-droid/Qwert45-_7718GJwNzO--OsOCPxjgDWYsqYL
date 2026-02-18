# База данных форума EZRP

## Описание

MySQL база данных для форума EZRP, заменяющая localStorage. Содержит все необходимые таблицы для работы форума.

## Установка

### 1. Требования
- MySQL 5.7+ или MariaDB 10.2+
- Доступ к MySQL с правами создания базы данных

### 2. Создание базы данных

```bash
mysql -u root -p < database.sql
```

Или через MySQL Workbench / phpMyAdmin:
1. Откройте файл `database.sql`
2. Выполните все запросы

### 3. Настройка подключения

В вашем backend-коде (PHP/Node.js/Python) используйте следующие параметры:

```php
// PHP пример
$host = 'localhost';
$dbname = 'ezrp_forum';
$username = 'your_db_user';
$password = 'your_db_password';
$charset = 'utf8mb4';
```

```javascript
// Node.js пример
const mysql = require('mysql2');
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'your_db_user',
  password: 'your_db_password',
  database: 'ezrp_forum',
  charset: 'utf8mb4'
});
```

## Структура базы данных

### Основные таблицы

1. **users** - Пользователи форума
   - `id` - Уникальный ID
   - `username` - Имя пользователя (уникальное)
   - `email` - Email (уникальный)
   - `password` - Пароль (рекомендуется хеширование)
   - `static_id` - Статический ID игрока
   - `is_admin` - Флаг администратора
   - `created_at`, `updated_at` - Временные метки

2. **admins** - Список администраторов
   - `username` - Имя администратора
   - `added_by` - Кто добавил
   - `added_at` - Когда добавлен

3. **blocked_users** - Заблокированные пользователи
   - `username` - Имя пользователя
   - `reason` - Причина блокировки
   - `blocked_by` - Кто заблокировал
   - `blocked_at` - Когда заблокирован

4. **categories** - Категории форума
   - `id` - ID категории (например: 'server1')
   - `name` - Название
   - `parent_id` - Родительская категория
   - `icon` - Иконка
   - `sort_order` - Порядок сортировки

5. **category_settings** - Настройки категорий
   - `category_id` - ID категории
   - `allow_new_topics` - Разрешить создание новых тем

6. **topics** - Темы форума
   - `id` - Уникальный ID темы
   - `title` - Название темы
   - `category_id` - ID категории
   - `author` - Автор (username)
   - `status` - Статус (pending/reviewed/resolved)
   - `is_closed` - Закрыта ли тема
   - `views` - Количество просмотров

7. **posts** - Сообщения в темах
   - `id` - Уникальный ID поста
   - `topic_id` - ID темы
   - `author` - Автор (username)
   - `text` - Текст сообщения
   - `post_number` - Номер поста в теме (автоматически)

8. **avatars** - Аватары пользователей
   - `username` - Имя пользователя
   - `avatar_data` - Base64 данные аватара

### Представления (Views)

- **topics_with_stats** - Темы с количеством постов и последним сообщением
- **categories_with_stats** - Категории с количеством тем и сообщений

## Данные по умолчанию

После установки создаются:

1. **Администратор по умолчанию:**
   - Логин: `admin`
   - Пароль: `OsOCPxjgDWYsqYL`
   - Email: `admin@ezrp.ru`

2. **Категории форума:**
   - Все категории из текущего форума (правила, серверы, поддержка, общение и т.д.)

## Безопасность

### Важные рекомендации:

1. **Хеширование паролей:**
   - В продакшене НЕ храните пароли в открытом виде
   - Используйте bcrypt, argon2 или аналогичные алгоритмы
   - Пример для PHP:
   ```php
   $hashed_password = password_hash($password, PASSWORD_BCRYPT);
   ```

2. **Подготовленные запросы:**
   - Всегда используйте prepared statements для защиты от SQL-инъекций
   ```php
   $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ?");
   $stmt->execute([$username]);
   ```

3. **Права доступа:**
   - Создайте отдельного пользователя БД для приложения
   - Дайте только необходимые права (SELECT, INSERT, UPDATE, DELETE)
   ```sql
   CREATE USER 'forum_user'@'localhost' IDENTIFIED BY 'strong_password';
   GRANT SELECT, INSERT, UPDATE, DELETE ON ezrp_forum.* TO 'forum_user'@'localhost';
   ```

4. **Резервное копирование:**
   ```bash
   mysqldump -u root -p ezrp_forum > backup_$(date +%Y%m%d).sql
   ```

## Примеры использования

См. файл `database_queries.sql` для примеров SQL-запросов.

### Основные операции:

- Регистрация пользователя
- Авторизация
- Создание темы
- Создание поста
- Получение списка тем категории
- Получение постов темы
- Управление администраторами
- Блокировка пользователей

## Миграция с localStorage

Для миграции существующих данных из localStorage в MySQL:

1. Экспортируйте данные из localStorage (через консоль браузера)
2. Создайте скрипт миграции (PHP/Node.js/Python)
3. Импортируйте данные в MySQL

Пример структуры скрипта миграции:
```javascript
// Пример для Node.js
const users = JSON.parse(localStorage.getItem('forum_users') || '[]');
for (const user of users) {
  // Вставка в MySQL
  await db.query('INSERT INTO users ...', [user.username, user.email, ...]);
}
```

## Поддержка

При возникновении проблем:
1. Проверьте логи MySQL
2. Убедитесь, что все таблицы созданы
3. Проверьте права доступа пользователя БД
4. Убедитесь, что используется правильная кодировка (utf8mb4)

## Версия

- Версия БД: 1.0
- Дата создания: 2026-02-15
- Совместимость: MySQL 5.7+, MariaDB 10.2+
