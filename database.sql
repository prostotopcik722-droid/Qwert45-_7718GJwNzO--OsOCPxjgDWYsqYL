-- База данных для форума EZRP
-- MySQL 5.7+ / MariaDB 10.2+

-- Создание базы данных
-- ВАЖНО: Если база данных уже существует (prostouz_ezrp), пропустите эту строку
-- CREATE DATABASE IF NOT EXISTS `prostouz_ezrp` 
-- CHARACTER SET utf8mb4 
-- COLLATE utf8mb4_unicode_ci;

-- Используйте существующую базу данных
USE `prostouz_ezrp`;

-- Таблица пользователей
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL COMMENT 'Хеш пароля (рекомендуется bcrypt)',
  `static_id` VARCHAR(50) DEFAULT NULL COMMENT 'Статический ID игрока',
  `is_admin` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Является ли администратором',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_username` (`username`),
  INDEX `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица администраторов (дополнительная для управления правами)
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `added_by` VARCHAR(50) DEFAULT NULL COMMENT 'Кто добавил администратора',
  `added_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`username`) REFERENCES `users`(`username`) ON DELETE CASCADE,
  INDEX `idx_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица заблокированных пользователей
CREATE TABLE IF NOT EXISTS `blocked_users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL,
  `reason` TEXT DEFAULT NULL COMMENT 'Причина блокировки',
  `blocked_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `blocked_by` VARCHAR(50) DEFAULT NULL COMMENT 'Кто заблокировал',
  INDEX `idx_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица категорий форума
CREATE TABLE IF NOT EXISTS `categories` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY COMMENT 'ID категории (например: server1, rules-general)',
  `name` VARCHAR(200) NOT NULL COMMENT 'Название категории',
  `parent_id` VARCHAR(50) DEFAULT NULL COMMENT 'Родительская категория',
  `description` TEXT DEFAULT NULL COMMENT 'Описание категории',
  `icon` VARCHAR(20) DEFAULT '💬' COMMENT 'Иконка категории',
  `sort_order` INT DEFAULT 0 COMMENT 'Порядок сортировки',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`parent_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL,
  INDEX `idx_parent` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица настроек категорий
CREATE TABLE IF NOT EXISTS `category_settings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `category_id` VARCHAR(50) NOT NULL,
  `allow_new_topics` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Разрешить создание новых тем',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `unique_category` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица тем
CREATE TABLE IF NOT EXISTS `topics` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(500) NOT NULL COMMENT 'Название темы',
  `category_id` VARCHAR(50) NOT NULL,
  `author` VARCHAR(50) NOT NULL COMMENT 'Автор темы (username)',
  `status` ENUM('pending', 'reviewed', 'resolved') NOT NULL DEFAULT 'pending' COMMENT 'Статус темы',
  `is_closed` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Закрыта ли тема',
  `views` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Количество просмотров',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`author`) REFERENCES `users`(`username`) ON DELETE CASCADE,
  INDEX `idx_category` (`category_id`),
  INDEX `idx_author` (`author`),
  INDEX `idx_status` (`status`),
  INDEX `idx_closed` (`is_closed`),
  INDEX `idx_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица постов (сообщений в темах)
CREATE TABLE IF NOT EXISTS `posts` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `topic_id` BIGINT UNSIGNED NOT NULL,
  `author` VARCHAR(50) NOT NULL COMMENT 'Автор поста (username)',
  `text` TEXT NOT NULL COMMENT 'Текст сообщения',
  `post_number` INT UNSIGNED NOT NULL COMMENT 'Номер поста в теме (1, 2, 3...)',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`author`) REFERENCES `users`(`username`) ON DELETE CASCADE,
  INDEX `idx_topic` (`topic_id`),
  INDEX `idx_author` (`author`),
  INDEX `idx_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица аватаров пользователей
CREATE TABLE IF NOT EXISTS `avatars` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `avatar_data` LONGTEXT NOT NULL COMMENT 'Base64 данные аватара',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`username`) REFERENCES `users`(`username`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Вставка начальных данных

-- Создание администратора по умолчанию (пароль: OsOCPxjgDWYsqYL)
-- ВАЖНО: В продакшене используйте хеширование паролей (bcrypt, argon2)
INSERT INTO `users` (`username`, `email`, `password`, `is_admin`) 
VALUES ('admin', 'admin@ezrp.ru', 'OsOCPxjgDWYsqYL', 1)
ON DUPLICATE KEY UPDATE `username`=`username`;

INSERT INTO `admins` (`username`, `added_by`) 
VALUES ('admin', 'system')
ON DUPLICATE KEY UPDATE `username`=`username`;

-- Вставка категорий форума
INSERT INTO `categories` (`id`, `name`, `parent_id`, `description`, `icon`, `sort_order`) VALUES
('rules-general', 'Общие правила проекта', NULL, NULL, '💬', 1),
('rules-criminal', 'Правила криминальных организаций', NULL, NULL, '💬', 2),
('rules-state', 'Правила государственных организаций', NULL, NULL, '💬', 3),
('rules-law', 'Общее законодательство', NULL, NULL, '💬', 4),
('server1', 'Сервер 1', NULL, NULL, '💬', 5),
('bugreport', 'Сообщить о баге', NULL, NULL, '⚙️', 6),
('bugreport-resolved', 'Рассмотренные баги', 'bugreport', NULL, '⚙️', 7),
('help', 'Помощь', NULL, NULL, '🎧', 8),
('help-donate', 'Проблемы с донатом', 'help', NULL, '🎧', 9),
('help-reports', 'Рассмотренные репорты', 'help', NULL, '🎧', 10),
('help-transfer', 'Заявка на перенос персонажа', 'help', NULL, '🎧', 11),
('chat', 'Курилка', NULL, 'Свободный раздел для общения и обмена опытом!', '💬', 12),
('suggestions', 'Предложения', NULL, NULL, '💡', 13),
('suggestions-resolved', 'Рассмотренные предложения', 'suggestions', NULL, '💡', 14),
('guides', 'Пользовательские гайды', NULL, NULL, '💬', 15),
('discord', 'Наш Discord', NULL, NULL, '🎧', 16),
('howto', 'Как начать играть?', NULL, NULL, 'ℹ️', 17),
('why', 'Почему именно EZRP?', NULL, NULL, '❓', 18)
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- Создание триггера для автоматической нумерации постов в теме
DELIMITER $$

CREATE TRIGGER `before_post_insert` 
BEFORE INSERT ON `posts`
FOR EACH ROW
BEGIN
  DECLARE max_post_num INT UNSIGNED DEFAULT 0;
  SELECT COALESCE(MAX(`post_number`), 0) INTO max_post_num 
  FROM `posts` 
  WHERE `topic_id` = NEW.`topic_id`;
  SET NEW.`post_number` = max_post_num + 1;
END$$

DELIMITER ;

-- Представления для удобных запросов

-- Представление: Темы с количеством постов и последним сообщением
CREATE OR REPLACE VIEW `topics_with_stats` AS
SELECT 
  t.`id`,
  t.`title`,
  t.`category_id`,
  c.`name` AS `category_name`,
  t.`author`,
  t.`status`,
  t.`is_closed`,
  t.`views`,
  COUNT(p.`id`) AS `posts_count`,
  MAX(p.`created_at`) AS `last_post_date`,
  t.`created_at`
FROM `topics` t
LEFT JOIN `posts` p ON t.`id` = p.`topic_id`
LEFT JOIN `categories` c ON t.`category_id` = c.`id`
GROUP BY t.`id`, t.`title`, t.`category_id`, c.`name`, t.`author`, t.`status`, t.`is_closed`, t.`views`, t.`created_at`;

-- Представление: Категории с количеством тем и сообщений
CREATE OR REPLACE VIEW `categories_with_stats` AS
SELECT 
  c.`id`,
  c.`name`,
  c.`parent_id`,
  c.`icon`,
  COUNT(DISTINCT t.`id`) AS `topics_count`,
  COUNT(p.`id`) AS `posts_count`,
  MAX(p.`created_at`) AS `last_post_date`
FROM `categories` c
LEFT JOIN `topics` t ON c.`id` = t.`category_id`
LEFT JOIN `posts` p ON t.`id` = p.`topic_id`
GROUP BY c.`id`, c.`name`, c.`parent_id`, c.`icon`;

-- Индексы для оптимизации запросов
CREATE INDEX `idx_topics_category_status` ON `topics` (`category_id`, `status`);
CREATE INDEX `idx_posts_topic_created` ON `posts` (`topic_id`, `created_at`);

-- Комментарии к таблицам
ALTER TABLE `users` COMMENT = 'Пользователи форума';
ALTER TABLE `admins` COMMENT = 'Список администраторов';
ALTER TABLE `blocked_users` COMMENT = 'Заблокированные пользователи';
ALTER TABLE `categories` COMMENT = 'Категории форума';
ALTER TABLE `category_settings` COMMENT = 'Настройки категорий';
ALTER TABLE `topics` COMMENT = 'Темы форума';
ALTER TABLE `posts` COMMENT = 'Сообщения в темах';
ALTER TABLE `avatars` COMMENT = 'Аватары пользователей';
