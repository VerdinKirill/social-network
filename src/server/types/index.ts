/**
 * Интерфейс пользователя
 */
export interface User {
  /** Уникальный идентификатор пользователя */
  id: string;
  /** Имя пользователя */
  firstName: string;
  /** Фамилия пользователя */
  lastName: string;
  /** Email адрес пользователя */
  email: string;
  /** Дата рождения пользователя */
  birthDate: string;
  /** URL фотографии пользователя (опционально) */
  photo?: string;
  /** Роль пользователя в системе */
  role: 'admin' | 'user';
  /** Статус пользователя */
  status: 'active' | 'blocked' | 'unconfirmed';
  /** Дата и время создания пользователя */
  createdAt: string;
}

/**
 * Интерфейс связи дружбы между пользователями
 */
export interface Friend {
  /** ID первого пользователя */
  userId: string;
  /** ID второго пользователя (друга) */
  friendId: string;
  /** Дата и время создания связи */
  createdAt: string;
}

/**
 * Интерфейс новости
 */
export interface News {
  /** Уникальный идентификатор новости */
  id: string;
  /** ID автора новости */
  authorId: string;
  /** Содержимое новости */
  content: string;
  /** Дата и время создания новости */
  createdAt: string;
  /** Статус новости */
  status: 'active' | 'blocked';
}

/**
 * Интерфейс сообщения между пользователями
 */
export interface Message {
  /** Уникальный идентификатор сообщения */
  id: string;
  /** ID отправителя сообщения */
  fromUserId: string;
  /** ID получателя сообщения */
  toUserId: string;
  /** Содержимое сообщения */
  content: string;
  /** Дата и время создания сообщения */
  createdAt: string;
  /** Флаг прочитанности сообщения */
  read: boolean;
}

