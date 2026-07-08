# Bloglist Backend

This repository contains the backend developed for Parts 4 of the Full Stack Open course.

The application is a RESTful API for managing a list of blogs. It allows users to create, list, update, and delete blogs, as well as register users and authenticate them using JWT.

## Technologies

- Node.js
- Express
- MongoDB + Mongoose
- JSON Web Tokens (JWT)
- bcrypt
- ESLint
- Node Test Runner + Supertest

## Installation

1. Clone the repository and navigate into the project folder:

```bash
git clone https://github.com/gustavomoya/fullstackopen-backend-bloglist.git
cd fullstackopen-backend-bloglist
```

2. Install the dependencies:

```bash
npm install
```

3. Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

4. Fill in the environment variables in the `.env` file:

```env
PORT=3001
MONGODB_URI=your_mongodb_connection_string
TEST_MONGODB_URI=your_test_mongodb_connection_string
SECRET=your_jwt_secret
```

## Scripts

- `npm run dev`: starts the server in development mode with `nodemon`.
- `npm start`: starts the server in production mode.
- `npm test`: runs the test suite.
- `npm run lint`: runs ESLint on the project.

## Main Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/blogs` | List all blogs |
| GET | `/api/blogs/:id` | Get a blog by ID |
| POST | `/api/blogs` | Create a new blog (requires token) |
| PUT | `/api/blogs/:id` | Update likes of a blog |
| DELETE | `/api/blogs/:id` | Delete a blog (requires token and ownership) |
| GET | `/api/users` | List all users |
| GET | `/api/users/:id` | Get a user by ID |
| POST | `/api/users` | Register a new user |
| POST | `/api/login` | Log in and receive a JWT |

## Authentication

To create or delete a blog, the client must send a JWT in the `Authorization` header using the following format:

```
Authorization: Bearer <token>
```

The token is obtained by logging in at `/api/login`.

## Running the Application

In development mode:

```bash
npm run dev
```

By default, the application runs on port `3001` and is available at:

```
http://localhost:3001/
```

## Running Tests

```bash
npm test -- tests/blog_api_test.js
npm test -- tests/user_api_test.js
```

The tests use the database configured in `TEST_MONGODB_URI`.

## License

ISC
