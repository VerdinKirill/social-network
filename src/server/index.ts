/**
 * Главный файл сервера приложения социальной сети
 * Настраивает Express сервер, middleware, маршруты и обработчики ошибок
 */

import express, { Express } from 'express';
import path from 'path';
import apiRoutes from './routes/api';
import pageRoutes from './routes/pages';

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Middleware для парсинга JSON и URL-encoded данных
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Настройка статических файлов
app.use('/public', express.static(path.join(__dirname, '../public')));

// Настройка шаблонизатора EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Подключение маршрутов
app.use('/api', apiRoutes);
app.use('/', pageRoutes);

/**
 * Глобальный обработчик ошибок
 * @param {Error} err - Объект ошибки
 * @param {express.Request} req - Объект запроса
 * @param {express.Response} res - Объект ответа
 * @param {express.NextFunction} next - Следующая функция middleware
 * @returns {void}
 */
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).render('pages/error', {
    title: 'Ошибка сервера',
    message: 'Произошла внутренняя ошибка сервера'
  });
});

/**
 * Обработчик 404 ошибки (страница не найдена)
 * @param {express.Request} req - Объект запроса
 * @param {express.Response} res - Объект ответа
 * @returns {void}
 */
app.use((req: express.Request, res: express.Response) => {
  res.status(404).render('pages/error', {
    title: 'Страница не найдена',
    message: 'Запрашиваемая страница не существует'
  });
});

/**
 * Запуск сервера
 */
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});

