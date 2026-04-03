# ConsultHub — Система онлайн-консультаций и Q&A

Полноценная платформа для получения консультаций у экспертов и ведения форума вопросов-ответов.

## Технологии

| Слой | Стек |
|------|------|
| Frontend | React 18, Vite, Tailwind CSS v3, React Router v6, Axios, Socket.io-client |
| Backend | Node.js, Express, Socket.io, Mongoose |
| База данных | MongoDB |
| Авторизация | JWT + bcryptjs |

## Структура проекта

```
curs/
├── backend/
│   ├── middleware/    # JWT middleware
│   ├── models/        # Mongoose модели (User, Question, Consultation)
│   ├── routes/        # API роуты (auth, questions, consultations)
│   ├── .env           # Переменные окружения
│   └── server.js      # Точка входа сервера
│
└── frontend/
    └── src/
        ├── api/           # Axios клиент и API функции
        ├── components/    # Переиспользуемые компоненты
        ├── contexts/      # AuthContext
        ├── pages/         # Страницы приложения
        └── utils/         # Утилиты
```

## Настройка и запуск

### 1. Требования

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) (локально или MongoDB Atlas)

### 2. Backend

```bash
cd backend

# Настройте переменные окружения
# Откройте .env и при необходимости измените MONGO_URI и JWT_SECRET

# Запуск в режиме разработки (с автоперезагрузкой)
npm run dev

# Сервер запустится на http://localhost:5000
```

### 3. Frontend

```bash
cd frontend

# Запуск в режиме разработки
npm run dev

# Приложение будет доступно на http://localhost:5173
```

### 4. Продакшн сборка frontend

```bash
cd frontend
npm run build
npm run preview
```

## API Endpoints

### Auth
| Метод | URL | Описание |
|-------|-----|----------|
| POST | `/api/auth/register` | Регистрация |
| POST | `/api/auth/login` | Вход |
| GET | `/api/auth/me` | Текущий пользователь (🔒) |

### Questions
| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/questions` | Список вопросов (поддерживает `?search=` и `?tag=`) |
| GET | `/api/questions/:id` | Детали вопроса с ответами |
| POST | `/api/questions` | Создать вопрос (🔒) |
| POST | `/api/questions/:id/answers` | Добавить ответ (🔒) |
| DELETE | `/api/questions/:id` | Удалить вопрос (🔒, только автор) |

### Consultations
| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/consultations/experts` | Список экспертов (🔒) |
| GET | `/api/consultations/history/:expertId` | История чата (🔒) |

### Socket.io Events
| Событие | Направление | Описание |
|---------|-------------|----------|
| `join_room` | client → server | Войти в комнату чата |
| `send_message` | client → server | Отправить сообщение |
| `receive_message` | server → client | Получить сообщение |

## Роли пользователей

- **client** — может задавать вопросы, оставлять ответы, запрашивать консультации
- **expert** — отображается в списке экспертов, может принимать чаты и отвечать на вопросы

## Переменные окружения (backend/.env)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/consultations
JWT_SECRET=your_super_secret_jwt_key_change_me_in_production
```
