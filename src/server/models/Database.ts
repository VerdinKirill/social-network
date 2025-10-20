import * as fs from 'fs';
import * as path from 'path';
import { User, Friend, News, Message } from '../types';

/**
 * Класс для работы с базой данных (файловое хранилище JSON)
 */
export class Database {
  private dataDir: string;
  private usersFile: string;
  private friendsFile: string;
  private newsFile: string;
  private messagesFile: string;

  /**
   * Создает экземпляр Database
   * @param {string} dataDir - Директория для хранения данных
   */
  constructor(dataDir: string = './data') {
    this.dataDir = path.resolve(dataDir);
    this.usersFile = path.join(this.dataDir, 'users.json');
    this.friendsFile = path.join(this.dataDir, 'friends.json');
    this.newsFile = path.join(this.dataDir, 'news.json');
    this.messagesFile = path.join(this.dataDir, 'messages.json');
    
    this.initDatabase();
  }

  /**
   * Инициализирует базу данных, создает файлы если их нет
   * @private
   * @returns {void}
   */
  private initDatabase(): void {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }

    if (!fs.existsSync(this.usersFile)) {
      this.saveUsers([]);
    }
    if (!fs.existsSync(this.friendsFile)) {
      this.saveFriends([]);
    }
    if (!fs.existsSync(this.newsFile)) {
      this.saveNews([]);
    }
    if (!fs.existsSync(this.messagesFile)) {
      this.saveMessages([]);
    }
  }

  // Users
  /**
   * Получает всех пользователей
   * @returns {User[]} Массив пользователей
   */
  getUsers(): User[] {
    const data = fs.readFileSync(this.usersFile, 'utf-8');
    return JSON.parse(data);
  }

  /**
   * Сохраняет пользователей в файл
   * @param {User[]} users - Массив пользователей для сохранения
   * @returns {void}
   */
  saveUsers(users: User[]): void {
    fs.writeFileSync(this.usersFile, JSON.stringify(users, null, 2));
  }

  /**
   * Получает пользователя по ID
   * @param {string} id - ID пользователя
   * @returns {User | undefined} Пользователь или undefined если не найден
   */
  getUserById(id: string): User | undefined {
    const users = this.getUsers();
    return users.find(user => user.id === id);
  }

  /**
   * Добавляет нового пользователя
   * @param {User} user - Данные пользователя
   * @returns {void}
   */
  addUser(user: User): void {
    const users = this.getUsers();
    users.push(user);
    this.saveUsers(users);
  }

  /**
   * Обновляет данные пользователя
   * @param {string} id - ID пользователя
   * @param {Partial<User>} updates - Данные для обновления
   * @returns {boolean} true если пользователь обновлен, false если не найден
   */
  updateUser(id: string, updates: Partial<User>): boolean {
    const users = this.getUsers();
    const index = users.findIndex(user => user.id === id);
    if (index === -1) return false;
    
    users[index] = { ...users[index], ...updates };
    this.saveUsers(users);
    return true;
  }

  /**
   * Удаляет пользователя
   * @param {string} id - ID пользователя
   * @returns {boolean} true если пользователь удален, false если не найден
   */
  deleteUser(id: string): boolean {
    const users = this.getUsers();
    const filtered = users.filter(user => user.id !== id);
    if (filtered.length === users.length) return false;
    
    this.saveUsers(filtered);
    return true;
  }

  // Friends
  /**
   * Получает все связи друзей
   * @returns {Friend[]} Массив связей друзей
   */
  getFriends(): Friend[] {
    const data = fs.readFileSync(this.friendsFile, 'utf-8');
    return JSON.parse(data);
  }

  /**
   * Сохраняет связи друзей в файл
   * @param {Friend[]} friends - Массив связей друзей для сохранения
   * @returns {void}
   */
  saveFriends(friends: Friend[]): void {
    fs.writeFileSync(this.friendsFile, JSON.stringify(friends, null, 2));
  }

  /**
   * Получает друзей пользователя
   * @param {string} userId - ID пользователя
   * @returns {Friend[]} Массив связей друзей пользователя
   */
  getUserFriends(userId: string): Friend[] {
    const friends = this.getFriends();
    return friends.filter(f => f.userId === userId || f.friendId === userId);
  }

  /**
   * Добавляет связь дружбы
   * @param {Friend} friend - Данные связи друзей
   * @returns {void}
   */
  addFriend(friend: Friend): void {
    const friends = this.getFriends();
    friends.push(friend);
    this.saveFriends(friends);
  }

  /**
   * Удаляет связь дружбы
   * @param {string} userId - ID пользователя
   * @param {string} friendId - ID друга
   * @returns {boolean} true если связь удалена, false если не найдена
   */
  removeFriend(userId: string, friendId: string): boolean {
    const friends = this.getFriends();
    const filtered = friends.filter(f => 
      !(f.userId === userId && f.friendId === friendId) &&
      !(f.userId === friendId && f.friendId === userId)
    );
    if (filtered.length === friends.length) return false;
    
    this.saveFriends(filtered);
    return true;
  }

  // News
  /**
   * Получает все новости
   * @returns {News[]} Массив новостей
   */
  getNews(): News[] {
    const data = fs.readFileSync(this.newsFile, 'utf-8');
    return JSON.parse(data);
  }

  /**
   * Сохраняет новости в файл
   * @param {News[]} news - Массив новостей для сохранения
   * @returns {void}
   */
  saveNews(news: News[]): void {
    fs.writeFileSync(this.newsFile, JSON.stringify(news, null, 2));
  }

  /**
   * Получает новость по ID
   * @param {string} id - ID новости
   * @returns {News | undefined} Новость или undefined если не найдена
   */
  getNewsById(id: string): News | undefined {
    const news = this.getNews();
    return news.find(n => n.id === id);
  }

  /**
   * Добавляет новую новость
   * @param {News} newsItem - Данные новости
   * @returns {void}
   */
  addNews(newsItem: News): void {
    const news = this.getNews();
    news.push(newsItem);
    this.saveNews(news);
  }

  /**
   * Обновляет новость
   * @param {string} id - ID новости
   * @param {Partial<News>} updates - Данные для обновления
   * @returns {boolean} true если новость обновлена, false если не найдена
   */
  updateNews(id: string, updates: Partial<News>): boolean {
    const news = this.getNews();
    const index = news.findIndex(n => n.id === id);
    if (index === -1) return false;
    
    news[index] = { ...news[index], ...updates };
    this.saveNews(news);
    return true;
  }

  /**
   * Удаляет новость
   * @param {string} id - ID новости
   * @returns {boolean} true если новость удалена, false если не найдена
   */
  deleteNews(id: string): boolean {
    const news = this.getNews();
    const filtered = news.filter(n => n.id !== id);
    if (filtered.length === news.length) return false;
    
    this.saveNews(filtered);
    return true;
  }

  // Messages
  /**
   * Получает все сообщения
   * @returns {Message[]} Массив сообщений
   */
  getMessages(): Message[] {
    const data = fs.readFileSync(this.messagesFile, 'utf-8');
    return JSON.parse(data);
  }

  /**
   * Сохраняет сообщения в файл
   * @param {Message[]} messages - Массив сообщений для сохранения
   * @returns {void}
   */
  saveMessages(messages: Message[]): void {
    fs.writeFileSync(this.messagesFile, JSON.stringify(messages, null, 2));
  }

  /**
   * Получает сообщения пользователя
   * @param {string} userId - ID пользователя
   * @returns {Message[]} Массив сообщений пользователя
   */
  getUserMessages(userId: string): Message[] {
    const messages = this.getMessages();
    return messages.filter(m => m.fromUserId === userId || m.toUserId === userId);
  }

  /**
   * Добавляет новое сообщение
   * @param {Message} message - Данные сообщения
   * @returns {void}
   */
  addMessage(message: Message): void {
    const messages = this.getMessages();
    messages.push(message);
    this.saveMessages(messages);
  }
}

