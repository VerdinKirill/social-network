import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Database } from '../models/Database';
import { User, Friend, News, Message } from '../types';

const router = Router();
const db = new Database();

/**
 * Валидация email адреса
 * @param {string} email - Email адрес для проверки
 * @returns {boolean} true если email валиден
 */
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// ============ USERS API ============

/**
 * GET /api/users
 * Получает всех пользователей
 * @returns {Object} JSON ответ с массивом пользователей
 */
router.get('/users', (req: Request, res: Response) => {
  try {
    const users = db.getUsers();
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch users' });
  }
});

/**
 * GET /api/users/:id
 * Получает пользователя по ID
 * @param {string} req.params.id - ID пользователя
 * @returns {Object} JSON ответ с данными пользователя
 */
router.get('/users/:id', (req: Request, res: Response) => {
  try {
    const user = db.getUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch user' });
  }
});

/**
 * POST /api/users
 * Создает нового пользователя
 * @param {Object} req.body - Данные пользователя (firstName, lastName, email, birthDate, photo, role, status)
 * @returns {Object} JSON ответ с созданным пользователем
 */
router.post('/users', (req: Request, res: Response) => {
  try {
    const { firstName, lastName, email, birthDate, photo, role, status } = req.body;
    
    // Валидация обязательных полей
    if (!firstName || !lastName || !email || !birthDate) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields: firstName, lastName, email, birthDate' 
      });
    }
    
    // Валидация email
    if (!isValidEmail(email)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid email format' 
      });
    }
    
    // Проверка уникальности email
    const existingUsers = db.getUsers();
    if (existingUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email already exists' 
      });
    }
    
    const newUser: User = {
      id: uuidv4(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      birthDate,
      photo,
      role: role || 'user',
      status: status || 'unconfirmed',
      createdAt: new Date().toISOString()
    };
    
    db.addUser(newUser);
    res.status(201).json({ success: true, data: newUser });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to create user' });
  }
});

/**
 * PUT /api/users/:id
 * Обновляет данные пользователя
 * @param {string} req.params.id - ID пользователя
 * @param {Object} req.body - Обновляемые поля пользователя
 * @returns {Object} JSON ответ с обновленным пользователем
 */
router.put('/users/:id', (req: Request, res: Response) => {
  try {
    const { firstName, lastName, email, birthDate, photo, role, status } = req.body;
    const updates: Partial<User> = {};
    
    // Валидация email если он предоставлен
    if (email) {
      if (!isValidEmail(email)) {
        return res.status(400).json({ 
          success: false, 
          error: 'Invalid email format' 
        });
      }
      
      // Проверка уникальности email (исключая текущего пользователя)
      const existingUsers = db.getUsers();
      if (existingUsers.some(u => u.email.toLowerCase() === email.toLowerCase() && u.id !== req.params.id)) {
        return res.status(400).json({ 
          success: false, 
          error: 'Email already exists' 
        });
      }
      
      updates.email = email.trim().toLowerCase();
    }
    
    if (firstName) updates.firstName = firstName.trim();
    if (lastName) updates.lastName = lastName.trim();
    if (birthDate) updates.birthDate = birthDate;
    if (photo !== undefined) updates.photo = photo;
    if (role) updates.role = role;
    if (status) updates.status = status;
    
    const success = db.updateUser(req.params.id, updates);
    if (!success) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    res.json({ success: true, data: db.getUserById(req.params.id) });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update user' });
  }
});

/**
 * DELETE /api/users/:id
 * Удаляет пользователя
 * @param {string} req.params.id - ID пользователя
 * @returns {Object} JSON ответ с результатом операции
 */
router.delete('/users/:id', (req: Request, res: Response) => {
  try {
    const success = db.deleteUser(req.params.id);
    if (!success) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete user' });
  }
});

// ============ FRIENDS API ============

/**
 * GET /api/users/:id/friends
 * Получает список друзей пользователя
 * @param {string} req.params.id - ID пользователя
 * @returns {Object} JSON ответ с массивом друзей
 */
router.get('/users/:id/friends', (req: Request, res: Response) => {
  try {
    const friendRelations = db.getUserFriends(req.params.id);
    const users = db.getUsers();
    
    const friends = friendRelations.map(relation => {
      const friendId = relation.userId === req.params.id ? relation.friendId : relation.userId;
      return users.find(u => u.id === friendId);
    }).filter(u => u !== undefined);
    
    res.json({ success: true, data: friends });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch friends' });
  }
});

/**
 * POST /api/users/:id/friends
 * Добавляет друга пользователю
 * @param {string} req.params.id - ID пользователя
 * @param {Object} req.body - Объект с friendId
 * @returns {Object} JSON ответ с созданной связью дружбы
 */
router.post('/users/:id/friends', (req: Request, res: Response) => {
  try {
    const friend: Friend = {
      userId: req.params.id,
      friendId: req.body.friendId,
      createdAt: new Date().toISOString()
    };
    
    db.addFriend(friend);
    res.status(201).json({ success: true, data: friend });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to add friend' });
  }
});

/**
 * DELETE /api/users/:id/friends/:friendId
 * Удаляет связь дружбы между пользователями
 * @param {string} req.params.id - ID пользователя
 * @param {string} req.params.friendId - ID друга
 * @returns {Object} JSON ответ с результатом операции
 */
router.delete('/users/:id/friends/:friendId', (req: Request, res: Response) => {
  try {
    const success = db.removeFriend(req.params.id, req.params.friendId);
    if (!success) {
      return res.status(404).json({ success: false, error: 'Friend relation not found' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to remove friend' });
  }
});

// ============ NEWS API ============

/**
 * GET /api/news
 * Получает все новости
 * @returns {Object} JSON ответ с массивом новостей
 */
router.get('/news', (req: Request, res: Response) => {
  try {
    const news = db.getNews();
    res.json({ success: true, data: news });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch news' });
  }
});

/**
 * GET /api/news/:id
 * Получает новость по ID
 * @param {string} req.params.id - ID новости
 * @returns {Object} JSON ответ с данными новости
 */
router.get('/news/:id', (req: Request, res: Response) => {
  try {
    const news = db.getNewsById(req.params.id);
    if (!news) {
      return res.status(404).json({ success: false, error: 'News not found' });
    }
    res.json({ success: true, data: news });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch news' });
  }
});

/**
 * POST /api/news
 * Создает новую новость
 * @param {Object} req.body - Данные новости (authorId, content, status)
 * @returns {Object} JSON ответ с созданной новостью
 */
router.post('/news', (req: Request, res: Response) => {
  try {
    const newNews: News = {
      id: uuidv4(),
      authorId: req.body.authorId,
      content: req.body.content,
      createdAt: new Date().toISOString(),
      status: req.body.status || 'active'
    };
    
    db.addNews(newNews);
    res.status(201).json({ success: true, data: newNews });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to create news' });
  }
});

/**
 * PUT /api/news/:id
 * Обновляет новость (контент или статус)
 * @param {string} req.params.id - ID новости
 * @param {Object} req.body - Обновляемые поля новости
 * @returns {Object} JSON ответ с обновленной новостью
 */
router.put('/news/:id', (req: Request, res: Response) => {
  try {
    const { content, status } = req.body;
    const updates: Partial<News> = {};
    
    if (content) updates.content = content;
    if (status) updates.status = status;
    
    const success = db.updateNews(req.params.id, updates);
    if (!success) {
      return res.status(404).json({ success: false, error: 'News not found' });
    }
    
    res.json({ success: true, data: db.getNewsById(req.params.id) });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update news' });
  }
});

/**
 * DELETE /api/news/:id
 * Удаляет новость
 * @param {string} req.params.id - ID новости
 * @returns {Object} JSON ответ с результатом операции
 */
router.delete('/news/:id', (req: Request, res: Response) => {
  try {
    const success = db.deleteNews(req.params.id);
    if (!success) {
      return res.status(404).json({ success: false, error: 'News not found' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete news' });
  }
});

// ============ MESSAGES API ============

/**
 * GET /api/users/:id/messages
 * Получает сообщения пользователя
 * @param {string} req.params.id - ID пользователя
 * @returns {Object} JSON ответ с массивом сообщений
 */
router.get('/users/:id/messages', (req: Request, res: Response) => {
  try {
    const messages = db.getUserMessages(req.params.id);
    res.json({ success: true, data: messages });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch messages' });
  }
});

/**
 * POST /api/messages
 * Отправляет сообщение
 * @param {Object} req.body - Данные сообщения (fromUserId, toUserId, content)
 * @returns {Object} JSON ответ с созданным сообщением
 */
router.post('/messages', (req: Request, res: Response) => {
  try {
    const newMessage: Message = {
      id: uuidv4(),
      fromUserId: req.body.fromUserId,
      toUserId: req.body.toUserId,
      content: req.body.content,
      createdAt: new Date().toISOString(),
      read: false
    };
    
    db.addMessage(newMessage);
    res.status(201).json({ success: true, data: newMessage });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to send message' });
  }
});

export default router;

