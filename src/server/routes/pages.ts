import { Router, Request, Response } from 'express';
import { Database } from '../models/Database';
import { AvatarHelper } from '../utils/avatarHelper';

const router = Router();
const db = new Database();

/**
 * GET /
 * Главная страница - отображает список всех пользователей
 * @returns {void} Рендерит страницу users.ejs
 */
router.get('/', (req: Request, res: Response) => {
  const users = db.getUsers();
  res.render('pages/users', {
    title: 'Пользователи',
    users,
    currentPage: 'users',
    AvatarHelper
  });
});

/**
 * GET /users
 * Страница со списком всех пользователей
 * @returns {void} Рендерит страницу users.ejs
 */
router.get('/users', (req: Request, res: Response) => {
  const users = db.getUsers();
  res.render('pages/users', {
    title: 'Пользователи',
    users,
    currentPage: 'users',
    AvatarHelper
  });
});

/**
 * GET /users/:id/friends
 * Страница с друзьями конкретного пользователя
 * @param {string} req.params.id - ID пользователя
 * @returns {void} Рендерит страницу friends.ejs или error.ejs
 */
router.get('/users/:id/friends', (req: Request, res: Response) => {
  const userId = req.params.id;
  const user = db.getUserById(userId);
  
  if (!user) {
    return res.status(404).render('pages/error', {
      title: 'Ошибка',
      message: 'Пользователь не найден'
    });
  }
  
  const friendRelations = db.getUserFriends(userId);
  const users = db.getUsers();
  
  const friends = friendRelations.map(relation => {
    const friendId = relation.userId === userId ? relation.friendId : relation.userId;
    return users.find(u => u.id === friendId);
  }).filter(u => u !== undefined);
  
  res.render('pages/friends', {
    title: `Друзья ${user.firstName} ${user.lastName}`,
    user,
    friends,
    currentPage: 'friends',
    AvatarHelper
  });
});

/**
 * GET /news
 * Страница со всеми новостями (с информацией об авторах)
 * @returns {void} Рендерит страницу news.ejs
 */
router.get('/news', (req: Request, res: Response) => {
  const newsItems = db.getNews();
  const users = db.getUsers();
  
  // Добавляем информацию об авторе к каждой новости
  const newsWithAuthors = newsItems.map(news => {
    const author = users.find(u => u.id === news.authorId);
    return {
      ...news,
      author
    };
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  res.render('pages/news', {
    title: 'Новости друзей',
    newsItems: newsWithAuthors,
    currentPage: 'news',
    AvatarHelper
  });
});

/**
 * GET /users/:id/friends-news
 * Страница с новостями друзей конкретного пользователя
 * @param {string} req.params.id - ID пользователя
 * @returns {void} Рендерит страницу friends-news.ejs или error.ejs
 */
router.get('/users/:id/friends-news', (req: Request, res: Response) => {
  const userId = req.params.id;
  const user = db.getUserById(userId);
  
  if (!user) {
    return res.status(404).render('pages/error', {
      title: 'Ошибка',
      message: 'Пользователь не найден'
    });
  }
  
  // Получаем друзей пользователя
  const friendRelations = db.getUserFriends(userId);
  const friendIds = friendRelations.map(relation => 
    relation.userId === userId ? relation.friendId : relation.userId
  );
  
  // Получаем новости друзей
  const allNews = db.getNews();
  const friendsNews = allNews.filter(news => friendIds.includes(news.authorId));
  
  // Добавляем информацию об авторе
  const users = db.getUsers();
  const newsWithAuthors = friendsNews.map(news => {
    const author = users.find(u => u.id === news.authorId);
    return {
      ...news,
      author
    };
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  res.render('pages/friends-news', {
    title: `Новости друзей ${user.firstName} ${user.lastName}`,
    user,
    newsItems: newsWithAuthors,
    currentPage: '',
    AvatarHelper
  });
});

export default router;

