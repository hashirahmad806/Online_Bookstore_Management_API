const express = require('express');
const Book = require('../models/Book');

const router = express.Router();

// check if book info is ok
const checkBook = (body, isUpdate = false) => {
  const errors = [];

  if (!isUpdate || body.title !== undefined) {
    if (!body.title || typeof body.title !== 'string' || !body.title.trim()) {
      errors.push('Please add a title');
    }
  }

  if (!isUpdate || body.author !== undefined) {
    if (!body.author || typeof body.author !== 'string' || !body.author.trim()) {
      errors.push('Please add an author');
    }
  }

  if (!isUpdate || body.price !== undefined) {
    if (body.price === undefined || body.price === null || body.price === '') {
      errors.push('Please add a price');
    } else if (typeof body.price !== 'number' || body.price < 0) {
      errors.push('Price should be 0 or more');
    }
  }

  if (body.publishedDate !== undefined && body.publishedDate !== null && body.publishedDate !== '') {
    const date = new Date(body.publishedDate);
    if (Number.isNaN(date.getTime())) {
      errors.push('Date is not valid');
    }
  }

  if (body.inStock !== undefined && typeof body.inStock !== 'boolean') {
    errors.push('inStock should be true or false');
  }

  return errors;
};

// get all books
router.get('/', async (req, res, next) => {
  try {
    const { author, genre, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (author) {
      filter.author = { $regex: author, $options: 'i' };
    }

    if (genre) {
      filter.genre = { $regex: genre, $options: 'i' };
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [books, totalBooks] = await Promise.all([
      Book.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Book.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: books.length,
      totalBooks,
      totalPages: Math.ceil(totalBooks / limitNum),
      currentPage: pageNum,
      data: books,
    });
  } catch (error) {
    next(error);
  }
});

// get one book by id
router.get('/:id', async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'No book found with this id',
      });
    }

    res.status(200).json({
      success: true,
      data: book,
    });
  } catch (error) {
    next(error);
  }
});

// add a new book
router.post('/', async (req, res, next) => {
  try {
    const errors = checkBook(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors.join(', '),
      });
    }

    const book = await Book.create({
      title: req.body.title.trim(),
      author: req.body.author.trim(),
      genre: req.body.genre?.trim(),
      price: req.body.price,
      publishedDate: req.body.publishedDate || undefined,
      inStock: req.body.inStock !== undefined ? req.body.inStock : true,
    });

    res.status(201).json({
      success: true,
      message: 'Book added',
      data: book,
    });
  } catch (error) {
    next(error);
  }
});

// update a book
router.put('/:id', async (req, res, next) => {
  try {
    const errors = checkBook(req.body, true);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors.join(', '),
      });
    }

    const updateData = {};

    if (req.body.title !== undefined) updateData.title = req.body.title.trim();
    if (req.body.author !== undefined) updateData.author = req.body.author.trim();
    if (req.body.genre !== undefined) updateData.genre = req.body.genre.trim();
    if (req.body.price !== undefined) updateData.price = req.body.price;
    if (req.body.publishedDate !== undefined) {
      updateData.publishedDate = req.body.publishedDate || null;
    }
    if (req.body.inStock !== undefined) updateData.inStock = req.body.inStock;

    const book = await Book.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'No book found with this id',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Book updated',
      data: book,
    });
  } catch (error) {
    next(error);
  }
});

// delete a book
router.delete('/:id', async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'No book found with this id',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Book deleted',
      data: book,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
