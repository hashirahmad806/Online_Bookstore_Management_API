// when url is wrong
const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'This page does not exist',
  });
};

// handle errors
const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.name === 'CastError') {
    return res.status(404).json({
      success: false,
      message: 'Wrong book id',
    });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(', '),
    });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Something went wrong',
  });
};

module.exports = { notFoundHandler, errorHandler };
