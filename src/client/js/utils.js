// Утилиты для работы с DOM и данными (ES6+ синтаксис)

/**
 * Отображает уведомление (alert) на странице
 * @param {string} message - Текст сообщения
 * @param {string} [type='info'] - Тип уведомления (info, success, warning, danger)
 * @returns {void}
 */
export const showAlert = (message, type = 'info') => {
  // Создаем или находим контейнер для уведомлений
  let alertContainer = document.getElementById('alert-container');
  if (!alertContainer) {
    alertContainer = document.createElement('div');
    alertContainer.id = 'alert-container';
    alertContainer.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 9999;
      max-width: 400px;
      width: 100%;
    `;
    document.body.appendChild(alertContainer);
  }
  
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type} alert-dismissible fade show shadow-lg mb-2`;
  alertDiv.role = 'alert';
  alertDiv.style.cssText = `
    animation: slideInRight 0.3s ease-out;
    margin-bottom: 10px;
  `;
  alertDiv.innerHTML = `
    <strong>${getAlertIcon(type)}</strong> ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  `;
  
  // Добавляем обработчик для кнопки закрытия
  const closeBtn = alertDiv.querySelector('.btn-close');
  closeBtn.addEventListener('click', () => {
    alertDiv.style.animation = 'slideOutRight 0.3s ease-out';
    setTimeout(() => alertDiv.remove(), 300);
  });
  
  alertContainer.appendChild(alertDiv);
  
  // Автоматически удалить через 5 секунд
  setTimeout(() => {
    if (alertDiv.parentElement) {
      alertDiv.style.animation = 'slideOutRight 0.3s ease-out';
      setTimeout(() => alertDiv.remove(), 300);
    }
  }, 5000);
};

/**
 * Возвращает иконку для типа уведомления
 * @param {string} type - Тип уведомления
 * @returns {string} HTML иконки
 */
const getAlertIcon = (type) => {
  const icons = {
    success: '✓',
    danger: '✕',
    warning: '⚠',
    info: 'ℹ'
  };
  return icons[type] || icons.info;
};

/**
 * Форматирует дату в формате локали ru-RU
 * @param {string} dateString - Строка с датой
 * @returns {string} Отформатированная дата
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU');
};

/**
 * Форматирует дату и время в формате локали ru-RU
 * @param {string} dateString - Строка с датой и временем
 * @returns {string} Отформатированная дата и время
 */
export const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleString('ru-RU');
};

/**
 * Создает debounced версию функции
 * @param {Function} func - Функция для debounce
 * @param {number} [delay=300] - Задержка в миллисекундах
 * @returns {Function} Debounced функция
 */
export const debounce = (func, delay = 300) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

/**
 * Показывает диалог подтверждения
 * @param {string} message - Текст сообщения
 * @returns {boolean} true если пользователь подтвердил действие
 */
export const confirmAction = (message) => {
  return confirm(message);
};

/**
 * Получает данные из формы
 * @param {string} formId - ID формы
 * @returns {Object} Объект с данными формы
 */
export const getFormData = (formId) => {
  const form = document.getElementById(formId);
  const formData = new FormData(form);
  const data = {};
  
  for (const [key, value] of formData.entries()) {
    data[key] = value;
  }
  
  return data;
};

/**
 * Очищает форму
 * @param {string} formId - ID формы
 * @returns {void}
 */
export const clearForm = (formId) => {
  const form = document.getElementById(formId);
  form.reset();
};

/**
 * Скрывает модальное окно Bootstrap
 * @param {string} modalId - ID модального окна
 * @returns {void}
 */
export const hideModal = (modalId) => {
  const modal = bootstrap.Modal.getInstance(document.getElementById(modalId));
  if (modal) {
    modal.hide();
  }
};

/**
 * Показывает модальное окно Bootstrap
 * @param {string} modalId - ID модального окна
 * @returns {void}
 */
export const showModal = (modalId) => {
  const modal = new bootstrap.Modal(document.getElementById(modalId));
  modal.show();
};

/**
 * Валидация email адреса
 * @param {string} email - Email адрес для проверки
 * @returns {boolean} true если email валиден
 */
export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

/**
 * Получает значение из input элемента
 * @param {string} id - ID элемента
 * @returns {string} Значение элемента или пустая строка
 */
export const getInputValue = (id) => {
  return document.getElementById(id)?.value || '';
};

/**
 * Устанавливает значение в input элемент
 * @param {string} id - ID элемента
 * @param {string} value - Значение для установки
 * @returns {void}
 */
export const setInputValue = (id, value) => {
  const input = document.getElementById(id);
  if (input) {
    input.value = value;
  }
};

