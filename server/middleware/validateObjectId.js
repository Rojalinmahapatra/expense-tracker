const mongoose = require('mongoose');

// Rejects malformed ids early with a 400 instead of letting Mongoose throw
const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    return next(new Error('Invalid expense id'));
  }
  next();
};

module.exports = validateObjectId;
