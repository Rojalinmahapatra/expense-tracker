const express = require('express');
const {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getSummary,
} = require('../controllers/expenseController');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

// NOTE: /summary must be declared before /:id so it is not treated as an id
router.get('/summary', getSummary);

router.route('/').get(getExpenses).post(createExpense);

router.route('/:id').put(validateObjectId, updateExpense).delete(validateObjectId, deleteExpense);

module.exports = router;
