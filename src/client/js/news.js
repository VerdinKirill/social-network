// Модуль управления новостями (ES6+)

import API from './api.js';
import { showAlert, confirmAction, getInputValue, hideModal, clearForm } from './utils.js';

const api = new API();

/**
 * Добавляет новую новость
 * @returns {Promise<void>}
 */
const addNews = async () => {
  console.log('addNews function called');
  const newsData = {
    authorId: getInputValue('authorId'),
    content: getInputValue('content'),
  };
  
  console.log('News data to create:', newsData);
  
  if (!newsData.authorId || !newsData.content) {
    showAlert('Пожалуйста, заполните все поля', 'warning');
    return;
  }
  
  try {
    const result = await api.createNews(newsData);
    console.log('Create news result:', result);
    
    if (result.success) {
      hideModal('addNewsModal');
      clearForm('addNewsForm');
      showAlert('Новость успешно опубликована!', 'success');
      
      // Получаем созданную новость с сервера
      console.log('Fetching news by ID:', result.data.id);
      const newsResult = await api.getNewsById(result.data.id);
      console.log('Get news result:', newsResult);
      
      if (newsResult.success) {
        // Получаем информацию об авторе
        console.log('Fetching author by ID:', newsData.authorId);
        const authorResult = await api.getUserById(newsData.authorId);
        console.log('Get author result:', authorResult);
        
        if (authorResult.success) {
          const newsWithAuthor = {
            ...newsResult.data,
            author: authorResult.data
          };
          addNewsToFeed(newsWithAuthor);
        }
      } else {
        // Fallback: используем данные из результата создания
        const authorResult = await api.getUserById(newsData.authorId);
        if (authorResult.success) {
          const newsWithAuthor = {
            ...result.data,
            author: authorResult.data
          };
          addNewsToFeed(newsWithAuthor);
        }
      }
    }
  } catch (error) {
    console.error('Error in addNews:', error);
    showAlert('Ошибка при публикации новости: ' + error.message, 'danger');
  }
};

/**
 * Добавляет новость в ленту без перезагрузки страницы
 * @param {Object} news - Объект новости с данными автора
 * @returns {void}
 */
const addNewsToFeed = (news) => {
  console.log('Adding news to feed:', news);
  const newsFeed = document.getElementById('newsFeed');
  if (!newsFeed) {
    console.error('News feed not found');
    return;
  }
  
  // Проверяем, есть ли сообщение "Новостей пока нет"
  const emptyAlert = newsFeed.querySelector('.alert-info');
  if (emptyAlert) {
    emptyAlert.remove();
  }
  
  // Создаем HTML новости
  const newsHTML = createNewsCard(news);
  
  // Вставляем в начало ленты
  newsFeed.insertAdjacentHTML('afterbegin', newsHTML);
  
  // Добавляем обработчики событий
  attachNewsEventListeners(news.id);
};

/**
 * Создает HTML карточки новости
 * @param {Object} news - Объект новости
 * @returns {string} HTML строка карточки новости
 */
const createNewsCard = (news) => {
  const author = news.author;
  const avatarColor = getAvatarColor(author.firstName + author.lastName);
  const initials = getInitials(author.firstName, author.lastName);
  const createdAt = new Date(news.createdAt).toLocaleString('ru-RU');
  
  const avatarHTML = author.photo
    ? `<img src="${author.photo}" alt="${author.firstName}" class="rounded-circle me-2" width="40" height="40">`
    : `<div class="user-avatar-initials avatar-sm avatar-${avatarColor} me-2">${initials}</div>`;
  
  const blockedBadge = news.status === 'blocked'
    ? '<span class="badge bg-danger me-2">Заблокирована</span>'
    : '';
  
  return `
    <div class="card mb-3 fade-in" data-news-id="${news.id}" data-status="${news.status}">
      <div class="card-body">
        <div class="d-flex align-items-center mb-3">
          ${avatarHTML}
          <div class="flex-grow-1">
            <h6 class="mb-0">${author.firstName} ${author.lastName}</h6>
            <small class="text-muted">${createdAt}</small>
          </div>
          ${blockedBadge}
          <div class="dropdown">
            <button class="btn btn-sm btn-light" type="button" data-bs-toggle="dropdown">
              <i class="bi bi-three-dots"></i>
            </button>
            <ul class="dropdown-menu">
              ${news.status === 'active' 
                ? '<li><a class="dropdown-item block-news" href="#" data-news-id="' + news.id + '">Заблокировать</a></li>'
                : '<li><a class="dropdown-item unblock-news" href="#" data-news-id="' + news.id + '">Разблокировать</a></li>'
              }
              <li><a class="dropdown-item delete-news" href="#" data-news-id="' + news.id + '">Удалить</a></li>
            </ul>
          </div>
        </div>
        <p class="card-text">${news.content}</p>
      </div>
    </div>
  `;
};

/**
 * Генерирует цвет аватара на основе имени
 * @param {string} name - Имя пользователя
 * @returns {string} Название цвета
 */
const getAvatarColor = (name) => {
  const colors = ['blue', 'slate', 'emerald', 'amber', 'rose', 'violet'];
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
};

/**
 * Генерирует инициалы из имени и фамилии
 * @param {string} firstName - Имя пользователя
 * @param {string} lastName - Фамилия пользователя
 * @returns {string} Инициалы (1-2 символа)
 */
const getInitials = (firstName, lastName) => {
  const first = firstName ? firstName.charAt(0).toUpperCase() : '';
  const last = lastName ? lastName.charAt(0).toUpperCase() : '';
  return `${first}${last}`;
};

/**
 * Привязывает обработчики событий к элементам новости
 * @param {string} newsId - ID новости
 * @returns {void}
 */
const attachNewsEventListeners = (newsId) => {
  const newsCard = document.querySelector(`[data-news-id="${newsId}"]`);
  if (!newsCard) return;
  
  const blockBtn = newsCard.querySelector('.block-news');
  const unblockBtn = newsCard.querySelector('.unblock-news');
  const deleteBtn = newsCard.querySelector('.delete-news');
  
  if (blockBtn) {
    blockBtn.addEventListener('click', (e) => {
      e.preventDefault();
      blockNews(newsId);
    });
  }
  
  if (unblockBtn) {
    unblockBtn.addEventListener('click', (e) => {
      e.preventDefault();
      unblockNews(newsId);
    });
  }
  
  if (deleteBtn) {
    deleteBtn.addEventListener('click', (e) => {
      e.preventDefault();
      deleteNews(newsId);
    });
  }
};

/**
 * Блокирует новость
 * @param {string} newsId - ID новости
 * @returns {Promise<void>}
 */
const blockNews = async (newsId) => {
  if (!confirmAction('Вы уверены, что хотите заблокировать эту новость?')) {
    return;
  }
  
  try {
    const result = await api.updateNews(newsId, { status: 'blocked' });
    
    if (result.success) {
      showAlert('Новость заблокирована!', 'success');
      
      // Обновление карточки новости
      const newsCard = document.querySelector(`[data-news-id="${newsId}"]`);
      if (newsCard) {
        newsCard.dataset.status = 'blocked';
        
        // Добавление бейджа заблокирована
        const cardBody = newsCard.querySelector('.card-body');
        const existingBadge = cardBody.querySelector('.badge');
        if (!existingBadge) {
          const badge = document.createElement('span');
          badge.className = 'badge bg-danger me-2';
          badge.textContent = 'Заблокирована';
          
          const headerDiv = cardBody.querySelector('.d-flex');
          const dropdown = headerDiv.querySelector('.dropdown');
          headerDiv.insertBefore(badge, dropdown);
        }
      }
      
      // Перезагрузка через 1 секунду для обновления кнопок
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  } catch (error) {
    showAlert('Ошибка при блокировке новости: ' + error.message, 'danger');
  }
};

/**
 * Разблокирует новость
 * @param {string} newsId - ID новости
 * @returns {Promise<void>}
 */
const unblockNews = async (newsId) => {
  if (!confirmAction('Вы уверены, что хотите разблокировать эту новость?')) {
    return;
  }
  
  try {
    const result = await api.updateNews(newsId, { status: 'active' });
    
    if (result.success) {
      showAlert('Новость разблокирована!', 'success');
      
      // Перезагрузка страницы через 1 секунду
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  } catch (error) {
    showAlert('Ошибка при разблокировке новости: ' + error.message, 'danger');
  }
};

/**
 * Удаляет новость
 * @param {string} newsId - ID новости
 * @returns {Promise<void>}
 */
const deleteNews = async (newsId) => {
  if (!confirmAction('Вы уверены, что хотите удалить эту новость?')) {
    return;
  }
  
  try {
    const result = await api.deleteNews(newsId);
    
    if (result.success) {
      showAlert('Новость удалена!', 'success');
      
      // Удаление карточки новости
      const newsCard = document.querySelector(`[data-news-id="${newsId}"]`);
      if (newsCard) {
        newsCard.style.opacity = '0';
        newsCard.style.transform = 'translateX(-20px)';
        setTimeout(() => newsCard.remove(), 300);
      }
    }
  } catch (error) {
    showAlert('Ошибка при удалении новости: ' + error.message, 'danger');
  }
};

/**
 * Загружает пользователей в select элемент
 * @returns {Promise<void>}
 */
const loadUsersToSelect = async () => {
  try {
    const result = await api.getUsers();
    
    if (result.success) {
      const select = document.getElementById('authorId');
      if (!select) return;
      
      // Очищаем существующие опции кроме первой
      select.innerHTML = '<option value="">Выберите пользователя</option>';
      
      // Добавляем пользователей
      result.data.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = `${user.firstName} ${user.lastName} (${user.email})`;
        select.appendChild(option);
      });
    }
  } catch (error) {
    console.error('Ошибка при загрузке пользователей:', error);
  }
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  // Загружаем пользователей в select
  loadUsersToSelect();
  
  // Добавление новости
  const saveNewsBtn = document.getElementById('saveNewsBtn');
  if (saveNewsBtn) {
    saveNewsBtn.addEventListener('click', addNews);
  }
  
  // Блокировка новости
  const blockButtons = document.querySelectorAll('.block-news');
  blockButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      const newsId = button.dataset.newsId;
      blockNews(newsId);
    });
  });
  
  // Разблокировка новости
  const unblockButtons = document.querySelectorAll('.unblock-news');
  unblockButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      const newsId = button.dataset.newsId;
      unblockNews(newsId);
    });
  });
  
  // Удаление новости
  const deleteButtons = document.querySelectorAll('.delete-news');
  deleteButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      const newsId = button.dataset.newsId;
      deleteNews(newsId);
    });
  });
  
  // Анимация новостей
  const newsCards = document.querySelectorAll('#newsFeed .card');
  newsCards.forEach((card, index) => {
    setTimeout(() => {
      card.style.opacity = '0';
      card.style.transition = 'all 0.3s ease';
      
      setTimeout(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, 50);
    }, index * 100);
  });
});

