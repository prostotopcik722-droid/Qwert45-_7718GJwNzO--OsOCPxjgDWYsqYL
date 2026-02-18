(function() {
  'use strict';

  var STORAGE_USER = 'forum_user';
  var STORAGE_ADMIN = 'forum_admin';
  var STORAGE_BLOCKED = 'forum_blocked';
  var STORAGE_CLOSED_TOPICS = 'forum_closed_topics';
  var STORAGE_TOPICS = 'forum_topics';
  var STORAGE_POSTS = 'forum_posts';
  var STORAGE_USERS = 'forum_users';
  var STORAGE_ADMINS = 'forum_admins';
  var STORAGE_AVATARS = 'forum_avatars';
  var STORAGE_CATEGORY_SETTINGS = 'forum_category_settings';

  function getAdmins() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_ADMINS) || '["admin"]');
    } catch (e) {
      return ['admin'];
    }
  }

  window.isAdmin = function() {
    var user = localStorage.getItem(STORAGE_USER);
    if (!user) return false;
    return localStorage.getItem(STORAGE_ADMIN) === '1' || getAdmins().indexOf(user) !== -1;
  };

  window.getBlocked = function() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_BLOCKED) || '[]');
    } catch (e) {
      return [];
    }
  };

  window.isUserBlocked = function(login) {
    return window.getBlocked().some(function(u) {
      return (u.login || '').toLowerCase() === (login || '').toLowerCase();
    });
  };

  window.blockUser = function(login, reason) {
    var blocked = window.getBlocked();
    if (blocked.some(function(u) { return (u.login || '').toLowerCase() === (login || '').toLowerCase(); })) return;
    blocked.push({ login: login, reason: reason || '' });
    localStorage.setItem(STORAGE_BLOCKED, JSON.stringify(blocked));
  };

  window.unblockUser = function(login) {
    var blocked = window.getBlocked().filter(function(u) {
      return (u.login || '').toLowerCase() !== (login || '').toLowerCase();
    });
    localStorage.setItem(STORAGE_BLOCKED, JSON.stringify(blocked));
  };

  window.isTopicClosed = function(topicId) {
    var closed = [];
    try {
      closed = JSON.parse(localStorage.getItem(STORAGE_CLOSED_TOPICS) || '[]');
    } catch (e) {}
    return closed.indexOf(String(topicId)) !== -1;
  };

  window.closeTopic = function(topicId) {
    var closed = [];
    try {
      closed = JSON.parse(localStorage.getItem(STORAGE_CLOSED_TOPICS) || '[]');
    } catch (e) {}
    var id = String(topicId);
    if (closed.indexOf(id) === -1) closed.push(id);
    localStorage.setItem(STORAGE_CLOSED_TOPICS, JSON.stringify(closed));
  };

  window.openTopic = function(topicId) {
    var closed = [];
    try {
      closed = JSON.parse(localStorage.getItem(STORAGE_CLOSED_TOPICS) || '[]');
    } catch (e) {}
    var id = String(topicId);
    closed = closed.filter(function(x) { return x !== id; });
    localStorage.setItem(STORAGE_CLOSED_TOPICS, JSON.stringify(closed));
  };

  window.getForumCategories = function() {
    return [
      { id: 'rules-general', name: 'Общие правила проекта', parent: null },
      { id: 'rules-criminal', name: 'Правила криминальных организаций', parent: null },
      { id: 'rules-state', name: 'Правила государственных организаций', parent: null },
      { id: 'rules-law', name: 'Общее законодательство', parent: null },
      { id: 'server1', name: 'Сервер 1', parent: null },
      { id: 'server1-org', name: 'Организации', parent: 'server1' },
      { id: 'server1-rp', name: 'RP Категория', parent: 'server1' },
      { id: 'server1-complaints', name: 'Жалобы и заявления', parent: 'server1' },
      { id: 'server1-events', name: 'Игровые мероприятия', parent: 'server1' },
      { id: 'bugreport', name: 'Сообщить о баге', parent: null },
      { id: 'bugreport-resolved', name: 'Рассмотренные баги', parent: 'bugreport' },
      { id: 'help', name: 'Помощь', parent: null },
      { id: 'help-donate', name: 'Проблемы с донатом', parent: 'help' },
      { id: 'help-reports', name: 'Рассмотренные репорты', parent: 'help' },
      { id: 'help-transfer', name: 'Заявка на перенос персонажа', parent: 'help' },
      { id: 'chat', name: 'Курилка', parent: null },
      { id: 'suggestions', name: 'Предложения', parent: null },
      { id: 'suggestions-resolved', name: 'Рассмотренные предложения', parent: 'suggestions' },
      { id: 'guides', name: 'Пользовательские гайды', parent: null },
      { id: 'discord', name: 'Наш Discord', parent: null },
      { id: 'howto', name: 'Как начать играть?', parent: null },
      { id: 'why', name: 'Почему именно EZRP?', parent: null }
    ];
  };

  window.getSubcategories = function(parentId) {
    return (window.getForumCategories()).filter(function(c) { return c.parent === parentId; });
  };

  window.getTopics = function() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_TOPICS) || '[]');
    } catch (e) {
      return [];
    }
  };

  window.createTopicInSection = function(categoryId, title, firstPostText) {
    var categories = window.getForumCategories();
    var cat = categories.find(function(c) { return c.id === categoryId; });
    if (!cat) return null;
    var topics = window.getTopics();
    var newId = String(Date.now());
    topics.push({
      id: newId,
      title: title,
      categoryId: categoryId,
      status: 'pending',
      date: new Date().toLocaleString('ru'),
      author: localStorage.getItem(STORAGE_USER) || 'admin'
    });
    localStorage.setItem(STORAGE_TOPICS, JSON.stringify(topics));
    var posts = {};
    try {
      posts = JSON.parse(localStorage.getItem(STORAGE_POSTS) || '{}');
    } catch (e) {}
    posts[newId] = [{ author: localStorage.getItem(STORAGE_USER) || 'admin', text: firstPostText || '', date: new Date().toISOString() }];
    localStorage.setItem(STORAGE_POSTS, JSON.stringify(posts));
    return newId;
  };

  window.moveTopicToSection = function(topicId, newCategoryId) {
    var topics = window.getTopics();
    var topic = topics.find(function(t) { return String(t.id) === String(topicId); });
    if (!topic) return false;
    topic.categoryId = newCategoryId;
    localStorage.setItem(STORAGE_TOPICS, JSON.stringify(topics));
    return true;
  };

  window.deleteTopic = function(topicId) {
    var id = String(topicId);
    var topics = window.getTopics().filter(function(t) { return String(t.id) !== id; });
    localStorage.setItem(STORAGE_TOPICS, JSON.stringify(topics));
    var posts = {};
    try {
      posts = JSON.parse(localStorage.getItem(STORAGE_POSTS) || '{}');
    } catch (e) {}
    delete posts[id];
    localStorage.setItem(STORAGE_POSTS, JSON.stringify(posts));
    var closed = [];
    try {
      closed = JSON.parse(localStorage.getItem(STORAGE_CLOSED_TOPICS) || '[]');
    } catch (e) {}
    closed = closed.filter(function(x) { return x !== id; });
    localStorage.setItem(STORAGE_CLOSED_TOPICS, JSON.stringify(closed));
    return true;
  };

  window.getAvatars = function() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_AVATARS) || '{}');
    } catch (e) { return {}; }
  };
  window.getAvatar = function(username) {
    var av = window.getAvatars()[username || ''];
    return (av && av.substring(0, 5) === 'data:') ? av : '';
  };
  window.setAvatar = function(username, dataUrl) {
    var avatars = window.getAvatars();
    avatars[username || ''] = dataUrl || '';
    localStorage.setItem(STORAGE_AVATARS, JSON.stringify(avatars));
  };

  window.getCategorySettings = function() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_CATEGORY_SETTINGS) || '{}');
    } catch (e) { return {}; }
  };
  window.getCategoryAllowNewTopics = function(catId) {
    var s = window.getCategorySettings()[catId];
    return s === undefined ? true : !!s.allowNewTopics;
  };
  window.setCategorySetting = function(catId, allowNewTopics) {
    var s = window.getCategorySettings();
    s[catId] = { allowNewTopics: !!allowNewTopics };
    localStorage.setItem(STORAGE_CATEGORY_SETTINGS, JSON.stringify(s));
  };

  window.getTopicViews = function(topicId) {
    try {
      var v = JSON.parse(localStorage.getItem('forum_topic_views') || '{}');
      return parseInt(v[topicId], 10) || 0;
    } catch (e) { return 0; }
  };

  function avatarHtml(username, sizeClass) {
    sizeClass = sizeClass || 'avatar-sm';
    var src = window.getAvatar ? window.getAvatar(username) : '';
    var letter = (username || '?').charAt(0).toUpperCase();
    if (src) return '<img class="avatar ' + sizeClass + '" src="' + escapeHtml(src) + '" alt="">';
    return '<span class="avatar avatar-placeholder ' + sizeClass + '" aria-hidden="true">' + letter + '</span>';
  }

  function renderHeaderAuth() {
    var loginBtn = document.getElementById('loginBtn');
    var registerBtn = document.getElementById('registerBtn');
    var userInfo = document.getElementById('userInfo');
    var userMenu = document.getElementById('userMenu');
    var adminLink = document.getElementById('adminLink');
    var currentUser = localStorage.getItem(STORAGE_USER);
    if (!currentUser && !loginBtn && !userInfo) return;
    if (currentUser) {
      if (loginBtn) loginBtn.classList.add('hidden');
      if (registerBtn) registerBtn.classList.add('hidden');
      if (userInfo) {
        userInfo.textContent = (window.isAdmin() ? 'Админ: ' : '') + currentUser;
        userInfo.classList.remove('hidden');
      }
      if (userMenu) {
        userMenu.classList.remove('hidden');
        var wrap = userMenu.querySelector('.user-avatar-wrap');
        var nameEl = userMenu.querySelector('.user-name');
        if (wrap) wrap.innerHTML = avatarHtml(currentUser, 'avatar-xs');
        if (nameEl) nameEl.textContent = currentUser;
        var adminDrop = userMenu.querySelector('.admin-link-dropdown');
        if (adminDrop) adminDrop.style.display = window.isAdmin() ? '' : 'none';
      }
      if (adminLink) adminLink.classList.remove('hidden');
    } else {
      if (loginBtn) loginBtn.classList.remove('hidden');
      if (registerBtn) registerBtn.classList.remove('hidden');
      if (userInfo) userInfo.classList.add('hidden');
      if (userMenu) userMenu.classList.add('hidden');
      if (adminLink) adminLink.classList.add('hidden');
    }
  }

  function showToast(message) {
    var toast = document.getElementById('adminOnlyToast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('hidden');
    setTimeout(function() {
      toast.classList.add('hidden');
    }, 4000);
  }

  // Логин через API и синхронизация с localStorage (для старого кода)
  function login(loginVal, password) {
    if (!loginVal || !password) return Promise.resolve(false);
    if (window.isUserBlocked && window.isUserBlocked(loginVal)) {
      alert('Этот пользователь заблокирован.');
      return Promise.resolve(false);
    }
    if (window.apiLogin) {
      return window.apiLogin(loginVal, password).then(function(result) {
        if (result && result.user) {
          localStorage.setItem(STORAGE_USER, result.user.username);
          localStorage.setItem(STORAGE_ADMIN, result.user.is_admin ? '1' : '0');
          renderHeaderAuth();
          return true;
        }
        return false;
      }).catch(function(err) {
        console.error(err);
        alert('Неверный логин или пароль.');
        return false;
      });
    }
    // Fallback на старую логику (если API недоступен)
    var users = [];
    try {
      users = JSON.parse(localStorage.getItem(STORAGE_USERS) || '[]');
    } catch (e) {}
    var user = users.find(function(u) {
      var match = (u.username || '').toLowerCase() === (loginVal || '').toLowerCase() ||
                  (u.email || '').toLowerCase() === (loginVal || '').toLowerCase();
      return match && (u.password || '') === password;
    });
    if (user) {
      localStorage.setItem(STORAGE_USER, user.username);
      localStorage.setItem(STORAGE_ADMIN, getAdmins().indexOf(user.username) !== -1 ? '1' : '0');
      renderHeaderAuth();
      return Promise.resolve(true);
    }
    return Promise.resolve(false);
  }

  function logout() {
    if (window.apiLogout) {
      window.apiLogout().catch(function(err) {
        console.error(err);
      });
    }
    localStorage.removeItem(STORAGE_USER);
    localStorage.removeItem(STORAGE_ADMIN);
    renderHeaderAuth();
  }

  document.addEventListener('DOMContentLoaded', function() {
    // Синхронизируем состояние авторизации с сервером
    if (window.apiGetCurrentUser) {
      window.apiGetCurrentUser().then(function(res) {
        if (res && res.user) {
          localStorage.setItem(STORAGE_USER, res.user.username);
          localStorage.setItem(STORAGE_ADMIN, res.user.is_admin ? '1' : '0');
        } else {
          localStorage.removeItem(STORAGE_USER);
          localStorage.removeItem(STORAGE_ADMIN);
        }
        renderHeaderAuth();
      }).catch(function() {
        renderHeaderAuth();
      });
    } else {
      renderHeaderAuth();
    }

    var loginBtn = document.getElementById('loginBtn');
    var registerBtn = document.getElementById('registerBtn');
    var loginModal = document.getElementById('loginModal');
    var registerModal = document.getElementById('registerModal');
    var loginForm = document.getElementById('loginForm');
    var logoutBtn = document.getElementById('logoutBtn');

    if (loginBtn && loginModal) {
      loginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        loginModal.classList.remove('hidden');
        if (registerModal) registerModal.classList.add('hidden');
      });
    }
    var showRegisterBtn = document.getElementById('showRegisterModal');
    var showLoginBtn = document.getElementById('showLoginModal');
    if (showRegisterBtn && loginModal && registerModal) {
      showRegisterBtn.addEventListener('click', function(e) {
        e.preventDefault();
        loginModal.classList.add('hidden');
        registerModal.classList.remove('hidden');
      });
    }
    if (showLoginBtn && registerModal) {
      showLoginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        registerModal.classList.add('hidden');
        if (loginModal) loginModal.classList.remove('hidden');
      });
    }
    document.querySelectorAll('.modal-close').forEach(function(btn) {
      btn.onclick = function() {
        var modal = btn.closest('.modal');
        if (modal) modal.classList.add('hidden');
      };
    });
    document.querySelectorAll('.password-toggle').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var id = btn.getAttribute('data-target');
        var input = id ? document.getElementById(id) : null;
        if (!input) return;
        if (input.type === 'password') {
          input.type = 'text';
          btn.textContent = '👁 Скрыть';
        } else {
          input.type = 'password';
          btn.textContent = '👁 Показать';
        }
      });
    });
    if (loginForm && loginModal) {
      loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        var form = e.target;
        var loginVal = (form.login && form.login.value) || '';
        var pass = (form.password && form.password.value) || '';
        login(loginVal, pass).then(function(ok) {
          if (ok) {
            loginModal.classList.add('hidden');
            if (form.login) form.login.value = '';
            if (form.password) form.password.value = '';
          }
        });
      });
    }
    var registerForm = document.getElementById('registerForm');
    var registerConsent = document.getElementById('registerConsent');
    var registerSubmitBtn = document.getElementById('registerSubmitBtn');
    var registerWaitHint = document.getElementById('registerWaitHint');
    if (registerConsent && registerSubmitBtn && registerWaitHint) {
      registerConsent.addEventListener('change', function() {
        if (!this.checked) {
          registerSubmitBtn.disabled = true;
          registerWaitHint.textContent = '(Пожалуйста, подождите 8 сек.)';
          return;
        }
        registerWaitHint.textContent = '(Ожидайте 8 сек...)';
        registerSubmitBtn.disabled = true;
        var left = 8;
        var t = setInterval(function() {
          left--;
          registerWaitHint.textContent = left > 0 ? '(Подождите ещё ' + left + ' сек.)' : '(Можно отправлять)';
          if (left <= 0) {
            clearInterval(t);
            registerSubmitBtn.disabled = false;
          }
        }, 1000);
      });
    }
    if (registerForm) {
      registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        var form = e.target;
        var username = (form.username && form.username.value) || '';
        var email = (form.email && form.email.value) || '';
        var password = (form.password && form.password.value) || '';
        var staticId = (form.staticId && form.staticId.value) || '';
        if (!username || !email || !password) {
          alert('Заполните все обязательные поля.');
          return;
        }

        if (window.apiRegister) {
          window.apiRegister(username, email, password, staticId).then(function(result) {
            if (result && result.user) {
              localStorage.setItem(STORAGE_USER, result.user.username);
              localStorage.setItem(STORAGE_ADMIN, result.user.is_admin ? '1' : '0');
              renderHeaderAuth();
              registerForm.reset();
              if (registerModal) registerModal.classList.add('hidden');
              if (loginModal) loginModal.classList.add('hidden');
              alert('Регистрация успешна. Вы вошли как ' + result.user.username + '.');
            }
          }).catch(function(err) {
            console.error(err);
            alert((err && err.message) || 'Ошибка регистрации.');
          });
          return;
        }

        // Fallback на localStorage, если API недоступен
        var users = [];
        try {
          users = JSON.parse(localStorage.getItem(STORAGE_USERS) || '[]');
        } catch (err) {}
        if (users.some(function(u) { return (u.username || '').toLowerCase() === username.toLowerCase(); })) {
          alert('Такое имя пользователя уже занято.');
          return;
        }
        if (users.some(function(u) { return (u.email || '').toLowerCase() === email.toLowerCase(); })) {
          alert('Эта почта уже зарегистрирована.');
          return;
        }
        users.push({ username: username, email: email, password: password, staticId: staticId });
        localStorage.setItem(STORAGE_USERS, JSON.stringify(users));

        localStorage.setItem(STORAGE_USER, username);
        localStorage.setItem(STORAGE_ADMIN, getAdmins().indexOf(username) !== -1 ? '1' : '0');
        renderHeaderAuth();

        registerForm.reset();
        if (registerModal) registerModal.classList.add('hidden');
        if (loginModal) loginModal.classList.add('hidden');
        alert('Регистрация успешна. Вы вошли как ' + username + '.');
      });
    }

    // Кнопка "Регистрация" в шапке форума
    if (registerBtn && registerModal) {
      registerBtn.addEventListener('click', function(e) {
        e.preventDefault();
        if (loginModal) loginModal.classList.add('hidden');
        registerModal.classList.remove('hidden');
      });
    }
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        logout();
        window.location.href = 'index.html';
      });
    }
    var logoutBtnHeader = document.getElementById('logoutBtnHeader');
    if (logoutBtnHeader) {
      logoutBtnHeader.addEventListener('click', function(e) {
        e.preventDefault();
        logout();
        window.location.href = 'index.html';
      });
    }
    var userMenuTrigger = document.getElementById('userMenuTrigger');
    var userDropdown = document.getElementById('userDropdown');
    if (userMenuTrigger && userDropdown) {
      userMenuTrigger.addEventListener('click', function(e) {
        e.stopPropagation();
        userDropdown.classList.toggle('hidden');
      });
      document.addEventListener('click', function() {
        userDropdown.classList.add('hidden');
      });
    }

    document.querySelectorAll('.forum-link[data-category]').forEach(function(link) {
      link.addEventListener('click', function(e) {
        e.preventDefault();
        var cat = this.getAttribute('data-category');
        var name = (this.querySelector('.forum-name') || this).textContent.trim();
        window.location.href = 'category.html?id=' + encodeURIComponent(cat) + '&name=' + encodeURIComponent(name);
      });
    });

    var newTopicBtn = document.getElementById('newTopicBtn');
    var topicActionsWrap = document.querySelector('.topic-actions');
    var onlyRepliesHint = document.getElementById('onlyRepliesHint');
    var adminOnlyHint = document.getElementById('adminOnlyHint');
    if (window.currentCategoryId !== undefined) {
      var allowNew = window.getCategoryAllowNewTopics && window.getCategoryAllowNewTopics(window.currentCategoryId);
      if (newTopicBtn) {
        if (window.isAdmin() && allowNew) {
          newTopicBtn.style.display = '';
          if (onlyRepliesHint) onlyRepliesHint.classList.add('hidden');
          if (adminOnlyHint) adminOnlyHint.classList.add('hidden');
        } else {
          newTopicBtn.style.display = 'none';
          if (allowNew) {
            if (onlyRepliesHint) onlyRepliesHint.classList.add('hidden');
            if (adminOnlyHint) adminOnlyHint.classList.remove('hidden');
          } else {
            if (onlyRepliesHint) onlyRepliesHint.classList.remove('hidden');
            if (adminOnlyHint) adminOnlyHint.classList.add('hidden');
          }
        }
        newTopicBtn.addEventListener('click', function() {
          if (!window.isAdmin()) {
            showToast('Создавать темы могут только администраторы. Войдите в аккаунт администратора.');
            return;
          }
          var catId = window.currentCategoryId || 'server1';
          var catName = window.currentCategoryName || 'Сервер 1';
          window.location.href = 'topic.html?id=new&cat=' + encodeURIComponent(catId) + '&catName=' + encodeURIComponent(catName) + '&title=' + encodeURIComponent('Новая тема');
        });
      }
    }

    var replyForm = document.getElementById('replyForm');
    if (replyForm) {
      replyForm.addEventListener('submit', function(e) {
        e.preventDefault();
        // Для обычных тем ответы отключены. Логика создания темы
        // переопределяется ниже, в блоке topicId === 'new'.
      });
    }

    if (window.currentCategoryId !== undefined) {
      var topicList = document.getElementById('topicList');
      if (topicList) {
        var topics = [];
        try {
          topics = JSON.parse(localStorage.getItem(STORAGE_TOPICS) || '[]');
        } catch (err) {}
        var catTopics = topics.filter(function(t) { return t.categoryId === window.currentCategoryId; });
        topicList.innerHTML = catTopics.length === 0 ? '<li class="no-messages">Пока нет тем</li>' : catTopics.map(function(t) {
          var statusClass = t.status || 'pending';
          var statusText = statusClass === 'resolved' ? 'РЕШЕНО' : statusClass === 'reviewed' ? 'РАССМОТРЕНО' : 'ОЖИДАЕТ РАССМОТРЕНИЯ';
          var closed = window.isTopicClosed(t.id);
          if (closed) statusText = 'ЗАКРЫТО';
          var href = 'topic.html?id=' + encodeURIComponent(t.id) + '&cat=' + encodeURIComponent(window.currentCategoryId) + '&catName=' + encodeURIComponent(window.currentCategoryName || '') + '&title=' + encodeURIComponent(t.title);
          var views = window.getTopicViews ? window.getTopicViews(t.id) : 0;
          var viewsStr = views >= 1000 ? (views / 1000).toFixed(1) + ' тыс.' : String(views);
          var author = t.author || '—';
          return '<li class="topic-row"><a href="' + href + '" class="topic-row-link">' +
            '<span class="topic-row-avatar">' + avatarHtml(t.author, 'avatar-sm') + '</span>' +
            '<span class="topic-row-main"><span class="status-tag ' + (closed ? 'resolved' : statusClass) + '">' + statusText + '</span> <span class="topic-row-title">' + escapeHtml(t.title) + '</span><span class="topic-row-meta">' + escapeHtml(author) + ' · ' + (t.date || '') + '</span></span>' +
            '<span class="topic-row-stats">🔒 Ответы: 0<br>Просмотры: ' + viewsStr + '</span>' +
            '<span class="topic-row-last">' + (t.date || '') + '<br>' + escapeHtml(author) + '<br>' + avatarHtml(t.author, 'avatar-sm') + '</span></a></li>';
        }).join('') || '';
      }
      var adminOnlyHint = document.getElementById('adminOnlyHint');
      if (adminOnlyHint) {
        if (!window.isAdmin()) adminOnlyHint.classList.remove('hidden');
      }
      var footerHint = document.getElementById('categoryFooterHint');
      if (footerHint) footerHint.classList.toggle('hidden', !!localStorage.getItem(STORAGE_USER));
    }

    if (window.currentTopicId !== undefined && document.getElementById('postsContainer')) {
      var backLink = document.getElementById('backToCategory');
      var titleEl = document.getElementById('topicTitleH2');
      var titleBread = document.getElementById('topicTitle');
      if (backLink && window.currentCategoryId) {
        backLink.href = 'category.html?id=' + encodeURIComponent(window.currentCategoryId) + '&name=' + encodeURIComponent(window.currentCategoryName || '');
        backLink.textContent = window.currentCategoryName || 'Раздел';
      }
      var topicId = window.currentTopicId;
      if (topicId === 'new') {
        titleEl.textContent = 'Создать тему';
        if (titleBread) titleBread.textContent = 'Создать тему';

        var wrap = document.getElementById('replyFormWrap');
        if (wrap && window.isAdmin()) {
          wrap.classList.add('create-topic-wrap');

          // Скрываем подсказку "Отвечать могут только администраторы" для экрана создания темы
          var replyHintEl = document.getElementById('replyAdminOnlyHint');
          if (replyHintEl) replyHintEl.style.display = 'none';

          // Собираем разметку формы "как на скрине"
          wrap.innerHTML =
            '<h3 class="create-topic-title-main">Создать тему</h3>' +
            '<form id="createTopicForm" class="create-topic-form">' +
              '<div class="create-topic-header">' +
                '<div class="create-topic-prefix">' +
                  '<span class="create-topic-prefix-label">(Без префикса)</span>' +
                '</div>' +
                '<input type="text" name="title" class="create-topic-title-input" placeholder="Заголовок темы" required>' +
              '</div>' +
              '<div class="create-topic-editor">' +
                '<textarea name="text" rows="8" class="create-topic-textarea" placeholder="Текст темы..."></textarea>' +
              '</div>' +
              '<div class="create-topic-footer">' +
                '<div class="create-topic-files">📎 Прикрепить файлы</div>' +
                '<div class="create-topic-settings">' +
                  '<label><input type="checkbox" checked> Отслеживать эту тему...</label>' +
                  '<label><input type="checkbox" checked> и получать уведомления на электронную почту</label>' +
                '</div>' +
                '<div class="create-topic-actions">' +
                  '<button type="submit" class="btn btn-primary create-topic-submit">Создать тему</button>' +
                '</div>' +
              '</div>' +
            '</form>';

          var form = document.getElementById('createTopicForm');
          if (form) {
            form.addEventListener('submit', function(e) {
              e.preventDefault();
              if (!window.isAdmin()) return;
              var title = (form.title && form.title.value) || 'Без названия';
              var text = (form.text && form.text.value) || '';

              var topics = [];
              try {
                topics = JSON.parse(localStorage.getItem(STORAGE_TOPICS) || '[]');
              } catch (err) {}

              var newId = String(Date.now());
              topics.push({
                id: newId,
                title: title,
                categoryId: window.currentCategoryId,
                status: 'pending',
                date: new Date().toLocaleString('ru'),
                author: localStorage.getItem(STORAGE_USER) || 'admin'
              });
              localStorage.setItem(STORAGE_TOPICS, JSON.stringify(topics));

              var posts = {};
              try {
                posts = JSON.parse(localStorage.getItem(STORAGE_POSTS) || '{}');
              } catch (e) {}
              posts[newId] = [{
                author: localStorage.getItem(STORAGE_USER) || 'admin',
                text: text,
                date: new Date().toISOString()
              }];
              localStorage.setItem(STORAGE_POSTS, JSON.stringify(posts));

              window.location.href =
                'topic.html?id=' + newId +
                '&cat=' + encodeURIComponent(window.currentCategoryId) +
                '&catName=' + encodeURIComponent(window.currentCategoryName || '') +
                '&title=' + encodeURIComponent(title);
            });
          }
        }

        var postsContainer = document.getElementById('postsContainer');
        if (postsContainer) postsContainer.innerHTML = '<p class="text-muted">Создайте тему, заполнив форму ниже.</p>';
        return;
      }
      if (titleEl) titleEl.textContent = window.currentTopicTitle || 'Тема';
      if (titleBread) titleBread.textContent = window.currentTopicTitle || 'Тема';

      var closed = window.isTopicClosed(topicId);
      var statusEl = document.getElementById('topicStatus');
      var adminTopicActions = document.getElementById('adminTopicActions');
      if (statusEl) {
        statusEl.textContent = closed ? 'ЗАКРЫТО' : 'ОЖИДАЕТ РАССМОТРЕНИЯ';
        statusEl.className = 'status-tag ' + (closed ? 'resolved' : 'pending');
      }
      if (window.isAdmin() && adminTopicActions) {
        adminTopicActions.classList.remove('hidden');
      }
      var closeTopicBtn = document.getElementById('closeTopicBtn');
      if (closeTopicBtn && topicId && topicId !== 'new') {
        closeTopicBtn.addEventListener('click', function() {
          window.closeTopic(topicId);
          window.location.reload();
        });
      }

      var replyFormWrap = document.getElementById('replyFormWrap');
      if (replyFormWrap) {
        if (closed) {
          var form = document.getElementById('replyForm');
          if (form) form.style.display = 'none';
        }
        var replyHint = document.getElementById('replyAdminOnlyHint');
        if (replyHint && window.isAdmin()) replyHint.classList.add('hidden');
      }

      var postsContainer = document.getElementById('postsContainer');
      if (postsContainer) {
        var posts = {};
        try {
          posts = JSON.parse(localStorage.getItem(STORAGE_POSTS) || '{}');
        } catch (e) {}
        var topicPosts = (posts[topicId] || []).slice();
        if (topicPosts.length === 0 && topicId !== 'new') {
          topicPosts.push({ author: 'Admin', text: 'Первое сообщение в теме.', date: new Date().toISOString() });
        }
        postsContainer.innerHTML = topicPosts.map(function(p, index) {
          var d = p.date ? new Date(p.date) : new Date();
          var dateStr = isNaN(d.getTime()) ? p.date : d.toLocaleString('ru');
          var isAdminRole = (p.author === 'admin' || (getAdmins && getAdmins().indexOf(p.author) !== -1));
          var roleLabel = isAdminRole ? 'АДМИНИСТРАТОР ФОРУМА' : 'ИГРОК';
          var roleClass = isAdminRole ? 'post-role post-role-admin' : 'post-role post-role-player';
          var userTitle = isAdminRole ? 'Администратор Форума' : 'Участник';
          return '<article class="post post-card">' +
            '<div class="post-sidebar">' +
              '<div class="post-avatar-wrap">' + avatarHtml(p.author, 'avatar-xl') + '</div>' +
              '<div class="post-username">' + escapeHtml(p.author) + '</div>' +
              '<div class="post-user-title">' + escapeHtml(userTitle) + '</div>' +
              '<div class="' + roleClass + '">' + escapeHtml(roleLabel) + '</div>' +
              '<ul class="post-stats">' +
                '<li>📅 Регистрация: —</li>' +
                '<li>💬 Сообщения: 0</li>' +
                '<li>👍 Реакции: 0</li>' +
                '<li>✔ Баллы: 0</li>' +
              '</ul>' +
            '</div>' +
            '<div class="post-main">' +
              '<div class="post-meta">' +
                '<span class="post-date">' + escapeHtml(dateStr) + '</span>' +
                '<span class="post-meta-right"><span class="post-tag-new">Новое</span> 🔗 📌 #' + (index + 1) + '</span>' +
              '</div>' +
              '<div class="post-body">' + escapeHtml(p.text) + '</div>' +
              '<div class="post-actions">' +
                '<span class="post-action">⚠ Жалоба</span>' +
                '<span class="post-action-right"><span class="post-action">👍 Лайк</span> <span class="post-action">↩ Ответ</span></span>' +
              '</div>' +
            '</div>' +
            '</article>';
        }).join('');
        var topicMetaLine = document.getElementById('topicMetaLine');
        if (topicMetaLine && topicPosts.length > 0) {
          var first = topicPosts[0];
          var fd = first.date ? new Date(first.date) : new Date();
          topicMetaLine.textContent = (first.author || '—') + ' · ' + (isNaN(fd.getTime()) ? first.date : fd.toLocaleString('ru')) + ' · #1';
        }
      }
    }
  });

  function escapeHtml(s) {
    if (!s) return '';
    var div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }
})();
