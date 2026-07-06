import { describe, expect, it } from 'vitest';
import { calculateTotal, formatPrice, validateEmail } from './helpers';

describe('helpers', () => {
  it('formats prices as USD', () => {
    expect(formatPrice(19.99)).toBe('$19.99');
  });

  it('calculates the total for items', () => {
    expect(calculateTotal([{ price: 10, quantity: 2 }, { price: 5, quantity: 1 }])).toBe(25);
  });

  it('validates email addresses', () => {
    expect(validateEmail('user@example.com')).toBe(true);
    expect(validateEmail('invalid-email')).toBe(false);
  });
});
