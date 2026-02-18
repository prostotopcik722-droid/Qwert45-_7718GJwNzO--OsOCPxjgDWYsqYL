-- Примеры SQL-запросов для работы с базой данных форума EZRP

USE `ezrp_forum`;

-- ============================================
-- ПОЛЬЗОВАТЕЛИ
-- ============================================

-- Регистрация нового пользователя
INSERT INTO `users` (`username`, `email`, `password`, `static_id`) 
VALUES ('username', 'user@example.com', 'hashed_password', '12345');

-- Авторизация пользователя (проверка логина и пароля)
SELECT `username`, `email`, `is_admin` 
FROM `users` 
WHERE (`username` = 'admin' OR `email` = 'admin@ezrp.ru') 
  AND `password` = 'OsOCPxjgDWYsqYL';

-- Проверка, является ли пользователь администратором
SELECT COUNT(*) > 0 AS `is_admin`
FROM `admins`
WHERE `username` = 'admin';

-- Проверка, заблокирован ли пользователь
SELECT COUNT(*) > 0 AS `is_blocked`, `reason`
FROM `blocked_users`
WHERE `username` = 'username';

-- Получить всех пользователей
SELECT `username`, `email`, `static_id`, `is_admin`, `created_at`
FROM `users`
ORDER BY `created_at` DESC;

-- ============================================
-- АДМИНИСТРАТОРЫ
-- ============================================

-- Добавить администратора
INSERT INTO `admins` (`username`, `added_by`) 
VALUES ('newadmin', 'admin');

-- Удалить администратора
DELETE FROM `admins` WHERE `username` = 'newadmin';

-- Получить список всех администраторов
SELECT `username`, `added_by`, `added_at`
FROM `admins`
ORDER BY `added_at` DESC;

-- ============================================
-- БЛОКИРОВКА ПОЛЬЗОВАТЕЛЕЙ
-- ============================================

-- Заблокировать пользователя
INSERT INTO `blocked_users` (`username`, `reason`, `blocked_by`)
VALUES ('username', 'Нарушение правил', 'admin');

-- Разблокировать пользователя
DELETE FROM `blocked_users` WHERE `username` = 'username';

-- Получить список заблокированных пользователей
SELECT `username`, `reason`, `blocked_at`, `blocked_by`
FROM `blocked_users`
ORDER BY `blocked_at` DESC;

-- ============================================
-- КАТЕГОРИИ
-- ============================================

-- Получить все категории с количеством тем и сообщений
SELECT * FROM `categories_with_stats`
ORDER BY `sort_order`, `name`;

-- Получить подкатегории конкретной категории
SELECT `id`, `name`, `icon`
FROM `categories`
WHERE `parent_id` = 'server1'
ORDER BY `sort_order`;

-- Получить настройки категории
SELECT `allow_new_topics`
FROM `category_settings`
WHERE `category_id` = 'server1';

-- Изменить настройки категории
INSERT INTO `category_settings` (`category_id`, `allow_new_topics`)
VALUES ('server1', 0)
ON DUPLICATE KEY UPDATE `allow_new_topics` = 0;

-- ============================================
-- ТЕМЫ
-- ============================================

-- Создать новую тему
INSERT INTO `topics` (`title`, `category_id`, `author`, `status`)
VALUES ('Название темы', 'server1', 'admin', 'pending');

-- Получить темы категории с количеством постов
SELECT 
  t.`id`,
  t.`title`,
  t.`author`,
  t.`status`,
  t.`is_closed`,
  t.`views`,
  COUNT(p.`id`) AS `posts_count`,
  MAX(p.`created_at`) AS `last_post_date`,
  t.`created_at`
FROM `topics` t
LEFT JOIN `posts` p ON t.`id` = p.`topic_id`
WHERE t.`category_id` = 'server1'
GROUP BY t.`id`
ORDER BY t.`created_at` DESC;

-- Получить тему с постами
SELECT 
  t.`id`,
  t.`title`,
  t.`category_id`,
  t.`author` AS `topic_author`,
  t.`status`,
  t.`is_closed`,
  t.`views`,
  t.`created_at` AS `topic_created`,
  p.`id` AS `post_id`,
  p.`author` AS `post_author`,
  p.`text` AS `post_text`,
  p.`post_number`,
  p.`created_at` AS `post_created`
FROM `topics` t
LEFT JOIN `posts` p ON t.`id` = p.`topic_id`
WHERE t.`id` = 1
ORDER BY p.`post_number` ASC;

-- Закрыть тему
UPDATE `topics` 
SET `is_closed` = 1 
WHERE `id` = 1;

-- Открыть тему
UPDATE `topics` 
SET `is_closed` = 0 
WHERE `id` = 1;

-- Изменить статус темы
UPDATE `topics` 
SET `status` = 'resolved' 
WHERE `id` = 1;

-- Увеличить счетчик просмотров темы
UPDATE `topics` 
SET `views` = `views` + 1 
WHERE `id` = 1;

-- Удалить тему (каскадно удалятся все посты)
DELETE FROM `topics` WHERE `id` = 1;

-- ============================================
-- ПОСТЫ
-- ============================================

-- Создать пост в теме
INSERT INTO `posts` (`topic_id`, `author`, `text`)
VALUES (1, 'admin', 'Текст сообщения');

-- Получить все посты темы
SELECT 
  p.`id`,
  p.`post_number`,
  p.`author`,
  p.`text`,
  p.`created_at`,
  u.`email`
FROM `posts` p
LEFT JOIN `users` u ON p.`author` = u.`username`
WHERE p.`topic_id` = 1
ORDER BY p.`post_number` ASC;

-- Получить последний пост в теме
SELECT 
  p.`id`,
  p.`author`,
  p.`text`,
  p.`created_at`
FROM `posts` p
WHERE p.`topic_id` = 1
ORDER BY p.`post_number` DESC
LIMIT 1;

-- Редактировать пост
UPDATE `posts` 
SET `text` = 'Новый текст сообщения', `updated_at` = CURRENT_TIMESTAMP
WHERE `id` = 1;

-- Удалить пост
DELETE FROM `posts` WHERE `id` = 1;

-- ============================================
-- АВАТАРЫ
-- ============================================

-- Сохранить аватар пользователя
INSERT INTO `avatars` (`username`, `avatar_data`)
VALUES ('admin', 'data:image/png;base64,iVBORw0KGgoAAAANS...')
ON DUPLICATE KEY UPDATE `avatar_data` = VALUES(`avatar_data`);

-- Получить аватар пользователя
SELECT `avatar_data`
FROM `avatars`
WHERE `username` = 'admin';

-- Удалить аватар пользователя
DELETE FROM `avatars` WHERE `username` = 'admin';

-- ============================================
-- СТАТИСТИКА
-- ============================================

-- Общая статистика форума
SELECT 
  (SELECT COUNT(*) FROM `users`) AS `total_users`,
  (SELECT COUNT(*) FROM `topics`) AS `total_topics`,
  (SELECT COUNT(*) FROM `posts`) AS `total_posts`,
  (SELECT COUNT(*) FROM `categories`) AS `total_categories`;

-- Топ пользователей по количеству сообщений
SELECT 
  u.`username`,
  COUNT(p.`id`) AS `posts_count`
FROM `users` u
LEFT JOIN `posts` p ON u.`username` = p.`author`
GROUP BY u.`username`
ORDER BY `posts_count` DESC
LIMIT 10;

-- Самые популярные темы (по просмотрам)
SELECT 
  t.`id`,
  t.`title`,
  t.`views`,
  COUNT(p.`id`) AS `posts_count`
FROM `topics` t
LEFT JOIN `posts` p ON t.`id` = p.`topic_id`
GROUP BY t.`id`
ORDER BY t.`views` DESC
LIMIT 10;

-- Последние сообщения на форуме
SELECT 
  p.`id`,
  p.`topic_id`,
  t.`title` AS `topic_title`,
  p.`author`,
  p.`text`,
  p.`created_at`
FROM `posts` p
JOIN `topics` t ON p.`topic_id` = t.`id`
ORDER BY p.`created_at` DESC
LIMIT 20;

-- ============================================
-- ПОИСК
-- ============================================

-- Поиск тем по названию
SELECT `id`, `title`, `category_id`, `author`, `created_at`
FROM `topics`
WHERE `title` LIKE '%поисковый запрос%'
ORDER BY `created_at` DESC;

-- Поиск постов по тексту
SELECT 
  p.`id`,
  p.`topic_id`,
  t.`title` AS `topic_title`,
  p.`author`,
  p.`text`,
  p.`created_at`
FROM `posts` p
JOIN `topics` t ON p.`topic_id` = t.`id`
WHERE p.`text` LIKE '%поисковый запрос%'
ORDER BY p.`created_at` DESC;

-- ============================================
-- ОЧИСТКА ДАННЫХ
-- ============================================

-- Удалить все данные (ОСТОРОЖНО!)
-- TRUNCATE TABLE `posts`;
-- TRUNCATE TABLE `topics`;
-- TRUNCATE TABLE `avatars`;
-- TRUNCATE TABLE `blocked_users`;
-- DELETE FROM `users` WHERE `username` != 'admin';
-- DELETE FROM `admins` WHERE `username` != 'admin';
