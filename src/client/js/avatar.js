/**
 * Генерирует цвет аватара на основе имени
 * @param {string} name - Имя пользователя
 * @returns {string} Название цвета
 */
export const getAvatarColor = (name) => {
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
export const getInitials = (firstName, lastName) => {
  const first = firstName ? firstName.charAt(0).toUpperCase() : '';
  const last = lastName ? lastName.charAt(0).toUpperCase() : '';
  return `${first}${last}`;
};

// Добавление в глобальную область видимости для использования в EJS
if (typeof window !== 'undefined') {
  window.getAvatarColor = getAvatarColor;
  window.getInitials = getInitials;
}

