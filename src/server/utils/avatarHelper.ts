/**
 * Вспомогательный класс для работы с аватарами пользователей
 */
export class AvatarHelper {
  private static colors = ['purple', 'pink', 'blue', 'green', 'orange', 'red'];
  
  /**
   * Генерирует цвет аватара на основе имени
   * @param {string} name - Имя пользователя
   * @returns {string} Название цвета
   */
  static getAvatarColor(name: string): string {
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return this.colors[hash % this.colors.length];
  }
  
  /**
   * Генерирует инициалы из имени и фамилии
   * @param {string} firstName - Имя пользователя
   * @param {string} [lastName] - Фамилия пользователя
   * @returns {string} Инициалы (1-2 символа)
   */
  static getInitials(firstName: string, lastName?: string): string {
    const first = firstName ? firstName.charAt(0).toUpperCase() : '';
    const last = lastName ? lastName.charAt(0).toUpperCase() : '';
    return `${first}${last}`;
  }
}

