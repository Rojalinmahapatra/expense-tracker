const Expense = require('../models/Expense');

// Only these fields can be set by the client (prevents mass-assignment of other fields)
const pickFields = (body) => {
  const allowed = ['title', 'amount', 'category', 'date', 'note'];
  return allowed.reduce((acc, key) => {
    if (body[key] !== undefined) acc[key] = body[key];
    return acc;
  }, {});
};

// GET /api/expenses?category=Food&month=2026-12&sort=amount_desc
const getExpenses = async (req, res, next) => {
  try {
    const { category, month, sort } = req.query;
    const filter = {};

    if (category) filter.category = category;

    if (month) {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        res.status(400);
        throw new Error('month must be in YYYY-MM format');
      }
      const [year, m] = month.split('-').map(Number);
      filter.date = {
        $gte: new Date(Date.UTC(year, m - 1, 1)),
        $lt: new Date(Date.UTC(year, m, 1)),
      };
    }

    let sortOption = { date: -1, createdAt: -1 };
    if (sort === 'amount_desc') {
      sortOption = { amount: -1 };
    } else if (sort === 'amount_asc') {
      sortOption = { amount: 1 };
    } else if (sort !== undefined) {
      res.status(400);
      throw new Error('sort must be amount_desc or amount_asc');
    }

    const expenses = await Expense.find(filter).sort(sortOption);
    res.json({ success: true, count: expenses.length, data: expenses });
  } catch (err) {
    next(err);
  }
};

// POST /api/expenses
const createExpense = async (req, res, next) => {
  try {
    const expense = await Expense.create(pickFields(req.body));
    res.status(201).json({ success: true, data: expense });
  } catch (err) {
    next(err);
  }
};

// PUT /api/expenses/:id
const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndUpdate(req.params.id, pickFields(req.body), {
      new: true,
      runValidators: true,
    });
    if (!expense) {
      res.status(404);
      throw new Error('Expense not found');
    }
    res.json({ success: true, data: expense });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/expenses/:id
const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) {
      res.status(404);
      throw new Error('Expense not found');
    }
    res.json({ success: true, message: 'Expense deleted' });
  } catch (err) {
    next(err);
  }
};

// GET /api/expenses/summary  -> total and per-category totals
const getSummary = async (req, res, next) => {
  try {
    const byCategory = await Expense.aggregate([
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]);
    const total = byCategory.reduce((sum, c) => sum + c.total, 0);
    res.json({
      success: true,
      data: {
        total: Math.round(total * 100) / 100,
        byCategory: byCategory.map((c) => ({
          category: c._id,
          total: Math.round(c.total * 100) / 100,
          count: c.count,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getExpenses, createExpense, updateExpense, deleteExpense, getSummary };
