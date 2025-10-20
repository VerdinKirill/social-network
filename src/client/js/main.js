// Главный модуль (ES6+)

import API from './api.js';
import { showAlert } from './utils.js';
import { getAvatarColor, getInitials } from './avatar.js';

const api = new API();

// Генерация цвета аватара по имени
window.getAvatarColor = getAvatarColor;
window.getInitials = getInitials;

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Social Network Application loaded');
  
  // Проверка поддержки современных функций браузера
  if (!window.fetch) {
    showAlert('Ваш браузер не поддерживает современные функции. Пожалуйста, обновите браузер.', 'danger');
  }
  
  // Добавление плавных анимаций
  const cards = document.querySelectorAll('.card');
  cards.forEach((card, index) => {
    setTimeout(() => {
      card.classList.add('fade-in');
    }, index * 50);
  });
});

// Экспорт для использования в других модулях
export { api };

