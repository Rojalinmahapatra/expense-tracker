// Real Mongoose schema validation (validate() needs no database connection)
const Expense = require('../models/Expense');

const build = (overrides = {}) =>
  new Expense({ title: 'Lunch', amount: 120, category: 'Food', ...overrides });

// Returns the validation errors object, or undefined if the document is valid
const errorsOf = async (doc) => {
  try {
    await doc.validate();
    return undefined;
  } catch (err) {
    return err.errors;
  }
};

describe('Expense model validation', () => {
  it('accepts a valid expense', async () => {
    expect(await errorsOf(build())).toBeUndefined();
  });

  it('requires a title', async () => {
    const errors = await errorsOf(build({ title: '' }));
    expect(errors.title.message).toBe('Title is required');
  });

  it('rejects a title made only of spaces', async () => {
    const errors = await errorsOf(build({ title: '   ' }));
    expect(errors.title.message).toBe('Title is required');
  });

  it('rejects a title that is too short', async () => {
    const errors = await errorsOf(build({ title: 'a' }));
    expect(errors.title.message).toMatch(/at least 2/);
  });

  it('rejects a title longer than 100 characters', async () => {
    const errors = await errorsOf(build({ title: 'a'.repeat(101) }));
    expect(errors.title).toBeDefined();
  });

  it('requires an amount', async () => {
    const errors = await errorsOf(build({ amount: undefined }));
    expect(errors.amount.message).toBe('Amount is required');
  });

  it('rejects zero and negative amounts', async () => {
    const zero = await errorsOf(build({ amount: 0 }));
    expect(zero.amount.message).toBe('Amount must be greater than 0');
    const negative = await errorsOf(build({ amount: -10 }));
    expect(negative.amount).toBeDefined();
  });

  it('accepts an amount of 0.01', async () => {
    expect(await errorsOf(build({ amount: 0.01 }))).toBeUndefined();
  });

  it('rejects a non-numeric amount', async () => {
    const errors = await errorsOf(build({ amount: 'abc' }));
    expect(errors.amount).toBeDefined();
  });

  it('rejects a category outside the allowed list', async () => {
    const errors = await errorsOf(build({ category: 'Gambling' }));
    expect(errors.category.message).toMatch(/Category must be one of/);
  });

  it('rejects an invalid date', async () => {
    const errors = await errorsOf(build({ date: 'not-a-date' }));
    expect(errors.date).toBeDefined();
  });

  it('rejects a note longer than 300 characters', async () => {
    const errors = await errorsOf(build({ note: 'n'.repeat(301) }));
    expect(errors.note).toBeDefined();
  });

  it('defaults category to Other and note to empty', () => {
    const e = new Expense({ title: 'Misc', amount: 5 });
    expect(e.category).toBe('Other');
    expect(e.note).toBe('');
  });

  it('trims the title', () => {
    expect(build({ title: '  Lunch  ' }).title).toBe('Lunch');
  });
});
