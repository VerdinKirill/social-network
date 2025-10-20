// Модуль управления друзьями (ES6+)

import API from './api.js';
import { showAlert, confirmAction } from './utils.js';

const api = new API();

/**
 * Удаляет друга из списка друзей пользователя
 * @param {string} userId - ID пользователя
 * @param {string} friendId - ID друга для удаления
 * @returns {Promise<void>}
 */
const removeFriend = async (userId, friendId) => {
  if (!confirmAction('Вы уверены, что хотите удалить этого пользователя из друзей?')) {
    return;
  }
  
  try {
    const result = await api.removeFriend(userId, friendId);
    
    if (result.success) {
      showAlert('Пользователь удален из друзей!', 'success');
      
      // Удаление карточки друга
      const friendCard = document.querySelector(`[data-friend-id="${friendId}"]`);
      if (friendCard) {
        friendCard.style.opacity = '0';
        friendCard.style.transform = 'scale(0.9)';
        setTimeout(() => friendCard.remove(), 300);
      }
      
      // Проверка, есть ли еще друзья
      setTimeout(() => {
        const friendsList = document.getElementById('friendsList');
        if (friendsList && friendsList.children.length === 0) {
          window.location.reload();
        }
      }, 400);
    }
  } catch (error) {
    showAlert('Ошибка при удалении друга: ' + error.message, 'danger');
  }
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  // Удаление друга
  const removeButtons = document.querySelectorAll('.remove-friend');
  removeButtons.forEach(button => {
    button.addEventListener('click', () => {
      const userId = button.dataset.userId;
      const friendId = button.dataset.friendId;
      removeFriend(userId, friendId);
    });
  });
  
  // Анимация карточек
  const friendCards = document.querySelectorAll('#friendsList > div');
  friendCards.forEach((card, index) => {
    setTimeout(() => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      card.style.transition = 'all 0.3s ease';
      
      setTimeout(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, 50);
    }, index * 100);
  });
});

