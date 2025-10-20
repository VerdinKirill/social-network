/**
 * Класс для выполнения HTTP-запросов
 * @param {string} baseURL - Базовый URL для запросов
 * @returns {API} - Экземпляр класса API
 */
class API {
  constructor(baseURL = '/api') {
    this.baseURL = baseURL;
  }
  /**
   * Метод для выполнения запроса
   * @param {*} endpoint 
   * @param {*} options 
   * @returns 
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }
      
      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  /**
   *Метод для получения информации о пользователе
   * @returns {Promise<Object>} - Promise с данными ответа
   */
  async getUsers() {
    return this.request('/users');
  }
  /**
   * Метод для получения информации о пользователе по ID
   * @param {*} id 
   * @returns {Promise<Object>} - Promise с данными ответа
   */
  async getUserById(id) {
    return this.request(`/users/${id}`);
  }

  /**
   * Метод для создания пользователя
   * @param {*} userData 
   * @returns {Promise<Object>} - Promise с данными ответа
   */
  async createUser(userData) {
    return this.request('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  /**
   * Обновляет данные пользователя
   * @param {string} id - ID пользователя
   * @param {Object} userData - Данные для обновления
   * @returns {Promise<Object>} Promise с данными ответа
   */
  async updateUser(id, userData) {
    return this.request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  /**
   * Удаляет пользователя
   * @param {string} id - ID пользователя
   * @returns {Promise<Object>} Promise с данными ответа
   */
  async deleteUser(id) {
    return this.request(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  // Friends
  /**
   * Получает список друзей пользователя
   * @param {string} userId - ID пользователя
   * @returns {Promise<Object>} Promise с данными ответа
   */
  async getUserFriends(userId) {
    return this.request(`/users/${userId}/friends`);
  }

  /**
   * Добавляет друга пользователю
   * @param {string} userId - ID пользователя
   * @param {string} friendId - ID друга для добавления
   * @returns {Promise<Object>} Promise с данными ответа
   */
  async addFriend(userId, friendId) {
    return this.request(`/users/${userId}/friends`, {
      method: 'POST',
      body: JSON.stringify({ friendId }),
    });
  }

  /**
   * Удаляет друга у пользователя
   * @param {string} userId - ID пользователя
   * @param {string} friendId - ID друга для удаления
   * @returns {Promise<Object>} Promise с данными ответа
   */
  async removeFriend(userId, friendId) {
    return this.request(`/users/${userId}/friends/${friendId}`, {
      method: 'DELETE',
    });
  }

  // News
  /**
   * Получает все новости
   * @returns {Promise<Object>} Promise с данными ответа
   */
  async getNews() {
    return this.request('/news');
  }

  /**
   * Получает новость по ID
   * @param {string} id - ID новости
   * @returns {Promise<Object>} Promise с данными ответа
   */
  async getNewsById(id) {
    return this.request(`/news/${id}`);
  }

  /**
   * Создает новую новость
   * @param {Object} newsData - Данные новости
   * @returns {Promise<Object>} Promise с данными ответа
   */
  async createNews(newsData) {
    return this.request('/news', {
      method: 'POST',
      body: JSON.stringify(newsData),
    });
  }

  /**
   * Обновляет новость
   * @param {string} id - ID новости
   * @param {Object} newsData - Данные для обновления
   * @returns {Promise<Object>} Promise с данными ответа
   */
  async updateNews(id, newsData) {
    return this.request(`/news/${id}`, {
      method: 'PUT',
      body: JSON.stringify(newsData),
    });
  }

  /**
   * Удаляет новость
   * @param {string} id - ID новости
   * @returns {Promise<Object>} Promise с данными ответа
   */
  async deleteNews(id) {
    return this.request(`/news/${id}`, {
      method: 'DELETE',
    });
  }

  // Messages
  /**
   * Получает сообщения пользователя
   * @param {string} userId - ID пользователя
   * @returns {Promise<Object>} Promise с данными ответа
   */
  async getUserMessages(userId) {
    return this.request(`/users/${userId}/messages`);
  }

  /**
   * Отправляет сообщение
   * @param {Object} messageData - Данные сообщения
   * @returns {Promise<Object>} Promise с данными ответа
   */
  async sendMessage(messageData) {
    return this.request('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }
}

export default API;

