/**
 * JavaScript клиент для работы с API форума EZRP
 * Заменяет работу с localStorage на запросы к серверу
 */

(function() {
  'use strict';

  const API_BASE = 'api/';

  // Вспомогательная функция для отправки запросов
  async function apiRequest(endpoint, method = 'GET', data = null) {
    const options = {
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include' // Для работы с сессиями
    };

    if (data && (method === 'POST' || method === 'PUT')) {
      options.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(API_BASE + endpoint, options);
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Ошибка запроса');
      }
      
      return result;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // ============================================
  // АВТОРИЗАЦИЯ
  // ============================================

  window.apiLogin = async function(login, password) {
    return await apiRequest('auth.php?action=login', 'POST', { login, password });
  };

  window.apiRegister = async function(username, email, password, staticId) {
    return await apiRequest('auth.php?action=register', 'POST', {
      username,
      email,
      password,
      staticId
    });
  };

  window.apiLogout = async function() {
    return await apiRequest('auth.php?action=logout', 'POST');
  };

  window.apiGetCurrentUser = async function() {
    return await apiRequest('auth.php', 'GET');
  };

  // ============================================
  // ТЕМЫ
  // ============================================

  window.apiGetTopic = async function(topicId) {
    return await apiRequest('topics.php?id=' + topicId, 'GET');
  };

  window.apiGetTopicsByCategory = async function(categoryId) {
    return await apiRequest('topics.php?category=' + categoryId, 'GET');
  };

  window.apiCreateTopic = async function(title, categoryId, text) {
    return await apiRequest('topics.php', 'POST', {
      title,
      categoryId,
      text
    });
  };

  window.apiCloseTopic = async function(topicId) {
    return await apiRequest('topics.php?id=' + topicId, 'PUT', {
      is_closed: true
    });
  };

  window.apiOpenTopic = async function(topicId) {
    return await apiRequest('topics.php?id=' + topicId, 'PUT', {
      is_closed: false
    });
  };

  window.apiDeleteTopic = async function(topicId) {
    return await apiRequest('topics.php?id=' + topicId, 'DELETE');
  };

  // ============================================
  // ПОСТЫ
  // ============================================

  window.apiCreatePost = async function(topicId, text) {
    return await apiRequest('posts.php', 'POST', {
      topicId,
      text
    });
  };

  window.apiUpdatePost = async function(postId, text) {
    return await apiRequest('posts.php?id=' + postId, 'PUT', { text });
  };

  window.apiDeletePost = async function(postId) {
    return await apiRequest('posts.php?id=' + postId, 'DELETE');
  };

  // ============================================
  // КАТЕГОРИИ
  // ============================================

  window.apiGetCategories = async function() {
    return await apiRequest('categories.php', 'GET');
  };

  window.apiUpdateCategorySettings = async function(categoryId, allowNewTopics) {
    return await apiRequest('categories.php?id=' + categoryId, 'PUT', {
      allowNewTopics
    });
  };

  // ============================================
  // АДМИН-ПАНЕЛЬ
  // ============================================

  window.apiAddAdmin = async function(username, confirmPassword) {
    return await apiRequest('admin.php?action=add_admin', 'POST', { username, confirmPassword });
  };

  window.apiRemoveAdmin = async function(username) {
    return await apiRequest('admin.php?action=remove_admin', 'POST', { username });
  };

  window.apiGetAdmins = async function() {
    return await apiRequest('admin.php?action=admins', 'GET');
  };

  window.apiBlockUser = async function(username, reason) {
    return await apiRequest('admin.php?action=block_user', 'POST', {
      username,
      reason
    });
  };

  window.apiUnblockUser = async function(username) {
    return await apiRequest('admin.php?action=unblock_user', 'POST', { username });
  };

  window.apiGetBlockedUsers = async function() {
    return await apiRequest('admin.php?action=blocked', 'GET');
  };

  window.apiGetAllTopics = async function() {
    return await apiRequest('admin.php?action=all_topics', 'GET');
  };

  // ============================================
  // АВАТАРЫ
  // ============================================

  window.apiGetAvatar = async function(username) {
    return await apiRequest('avatars.php?username=' + username, 'GET');
  };

  window.apiSaveAvatar = async function(avatarData) {
    return await apiRequest('avatars.php', 'POST', { avatar: avatarData });
  };

  window.apiDeleteAvatar = async function(username) {
    return await apiRequest('avatars.php?username=' + username, 'DELETE');
  };

})();
