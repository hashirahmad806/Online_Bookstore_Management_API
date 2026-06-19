require('dotenv').config();

const express = require('express');

const connectDB = require('./config/db');
const requestLogger = require('./middleware/logger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const booksRouter = require('./routes/books');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(requestLogger);

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Book Store API is running',
    endpoints: {
      getAllBooks: 'GET /api/books',
      getOneBook: 'GET /api/books/:id',
      addBook: 'POST /api/books',
      updateBook: 'PUT /api/books/:id',
      deleteBook: 'DELETE /api/books/:id',
      searchByAuthorOrGenre: 'GET /api/books?author=xyz&genre=abc',
      pages: 'GET /api/books?page=1&limit=10',
    },
  });
});

app.use('/api/books', booksRouter);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
};

startServer();
