export const errorHandler = (err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'File too large' });
  }
  if (err.message === 'Invalid file type') {
    return res.status(400).json({ success: false, message: err.message });
  }
  const status = err.statusCode || err.status || 500;
  const message = err.message || 'Server error';
  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }
  res.status(status).json({ success: false, message });
};
