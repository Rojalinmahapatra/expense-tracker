// API tests run WITHOUT a real database: the Mongoose model is mocked,
// so we test routing, validation handling, status codes and response shapes.
// Schema validation rules are tested separately in model.test.js (real Mongoose validation).
const request = require('supertest');

jest.mock('../models/Expense');
const Expense = require('../models/Expense');
const app = require('../app');

const VALID_ID = '64b7f0c2a1b2c3d4e5f60718';

const sample = {
  _id: VALID_ID,
  title: 'Lunch',
  amount: 120,
  category: 'Food',
  date: '2026-12-10T00:00:00.000Z',
  note: '',
};

// Builds a chainable query mock: Expense.find().sort() -> resolves to value
const mockFind = (value) => {
  Expense.find.mockReturnValue({ sort: jest.fn().mockResolvedValue(value) });
};

beforeEach(() => jest.resetAllMocks());

describe('GET /api/health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('GET /api/expenses', () => {
  it('returns all expenses with a count', async () => {
    mockFind([sample]);
    const res = await request(app).get('/api/expenses');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ success: true, count: 1 });
    expect(res.body.data[0].title).toBe('Lunch');
  });

  it('applies the category filter', async () => {
    mockFind([]);
    await request(app).get('/api/expenses?category=Food');
    expect(Expense.find).toHaveBeenCalledWith({ category: 'Food' });
  });

  it('applies the month filter as a date range', async () => {
    mockFind([]);
    await request(app).get('/api/expenses?month=2026-12');
    const filter = Expense.find.mock.calls[0][0];
    expect(filter.date.$gte.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(filter.date.$lt.toISOString()).toBe('2027-01-01T00:00:00.000Z');
  });

  it('sorts by amount descending', async () => {
    mockFind([]);
    await request(app).get('/api/expenses?sort=amount_desc');
    const sort = Expense.find.mock.results[0].value.sort;
    expect(sort).toHaveBeenCalledWith({ amount: -1 });
  });

  it('sorts by amount ascending', async () => {
    mockFind([]);
    await request(app).get('/api/expenses?sort=amount_asc');
    const sort = Expense.find.mock.results[0].value.sort;
    expect(sort).toHaveBeenCalledWith({ amount: 1 });
  });

  it('defaults to newest first', async () => {
    mockFind([]);
    await request(app).get('/api/expenses');
    const sort = Expense.find.mock.results[0].value.sort;
    expect(sort).toHaveBeenCalledWith({ date: -1, createdAt: -1 });
  });

  it('keeps filters working while sorting', async () => {
    mockFind([]);
    await request(app).get('/api/expenses?category=Food&month=2026-12&sort=amount_asc');
    expect(Expense.find).toHaveBeenCalledWith(expect.objectContaining({
      category: 'Food',
      date: expect.any(Object),
    }));
    const sort = Expense.find.mock.results[0].value.sort;
    expect(sort).toHaveBeenCalledWith({ amount: 1 });
  });

  it('rejects an unsupported sort value with 400', async () => {
    mockFind([]);
    const res = await request(app).get('/api/expenses?sort=title_asc');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('sort must be amount_desc or amount_asc');
  });

  it('rejects a bad month format with 400', async () => {
    const res = await request(app).get('/api/expenses?month=December');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('returns 500 with a JSON error when the database fails', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    Expense.find.mockReturnValue({ sort: jest.fn().mockRejectedValue(new Error('db down')) });
    const res = await request(app).get('/api/expenses');
    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
  });
});

describe('POST /api/expenses', () => {
  it('creates an expense and returns 201', async () => {
    Expense.create.mockResolvedValue(sample);
    const res = await request(app)
      .post('/api/expenses')
      .send({ title: 'Lunch', amount: 120, category: 'Food' });
    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('Lunch');
  });

  it('ignores fields that are not allowed (no mass assignment)', async () => {
    Expense.create.mockResolvedValue(sample);
    await request(app).post('/api/expenses').send({ title: 'Lunch', amount: 5, _id: 'hack', isAdmin: true });
    expect(Expense.create).toHaveBeenCalledWith({ title: 'Lunch', amount: 5 });
  });

  it('returns 400 with error details on validation failure', async () => {
    const err = new Error('invalid');
    err.name = 'ValidationError';
    err.errors = { amount: { message: 'Amount must be greater than 0' } };
    Expense.create.mockRejectedValue(err);
    const res = await request(app).post('/api/expenses').send({ title: 'X', amount: -5 });
    expect(res.status).toBe(400);
    expect(res.body.errors).toContain('Amount must be greater than 0');
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .set('Content-Type', 'application/json')
      .send('{ bad json');
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/malformed json/i);
  });
});

describe('PUT /api/expenses/:id', () => {
  it('updates an expense', async () => {
    Expense.findByIdAndUpdate.mockResolvedValue({ ...sample, amount: 200 });
    const res = await request(app).put(`/api/expenses/${VALID_ID}`).send({ amount: 200 });
    expect(res.status).toBe(200);
    expect(res.body.data.amount).toBe(200);
    expect(Expense.findByIdAndUpdate).toHaveBeenCalledWith(
      VALID_ID,
      { amount: 200 },
      { new: true, runValidators: true }
    );
  });

  it('returns 404 when the expense does not exist', async () => {
    Expense.findByIdAndUpdate.mockResolvedValue(null);
    const res = await request(app).put(`/api/expenses/${VALID_ID}`).send({ amount: 1 });
    expect(res.status).toBe(404);
  });

  it('returns 400 for an invalid id', async () => {
    const res = await request(app).put('/api/expenses/not-an-id').send({ amount: 1 });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid expense id');
  });
});

describe('DELETE /api/expenses/:id', () => {
  it('deletes an expense', async () => {
    Expense.findByIdAndDelete.mockResolvedValue(sample);
    const res = await request(app).delete(`/api/expenses/${VALID_ID}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Expense deleted');
  });

  it('returns 404 when the expense does not exist', async () => {
    Expense.findByIdAndDelete.mockResolvedValue(null);
    const res = await request(app).delete(`/api/expenses/${VALID_ID}`);
    expect(res.status).toBe(404);
  });

  it('returns 400 for an invalid id', async () => {
    const res = await request(app).delete('/api/expenses/123');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/expenses/summary', () => {
  it('returns total and per-category totals', async () => {
    Expense.aggregate.mockResolvedValue([
      { _id: 'Food', total: 300.5, count: 3 },
      { _id: 'Travel', total: 100, count: 1 },
    ]);
    const res = await request(app).get('/api/expenses/summary');
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(400.5);
    expect(res.body.data.byCategory).toEqual([
      { category: 'Food', total: 300.5, count: 3 },
      { category: 'Travel', total: 100, count: 1 },
    ]);
  });

  it('returns a zero total when there are no expenses', async () => {
    Expense.aggregate.mockResolvedValue([]);
    const res = await request(app).get('/api/expenses/summary');
    expect(res.body.data.total).toBe(0);
    expect(res.body.data.byCategory).toEqual([]);
  });
});

describe('Unknown routes', () => {
  it('returns a JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
