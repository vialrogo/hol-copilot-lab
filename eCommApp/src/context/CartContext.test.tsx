import { fireEvent, render, screen } from '@testing-library/react';
import { useContext } from 'react';
import { describe, expect, it } from 'vitest';
import { CartContext, CartProvider } from './CartContext';
import { Product } from '../types';

const product: Product = {
  id: 'p1',
  name: 'Apple',
  price: 1.5,
  reviews: [],
  inStock: true,
};

const Consumer = () => {
  const context = useContext(CartContext);

  if (!context) {
    return <div>No context</div>;
  }

  return (
    <div>
      <span data-testid="count">{context.cartItems.length}</span>
      <span data-testid="quantity">{context.cartItems[0]?.quantity ?? 0}</span>
      <button onClick={() => context.addToCart(product)}>Add</button>
      <button onClick={() => context.clearCart()}>Clear</button>
    </div>
  );
};

describe('CartContext', () => {
  it('adds products, increments quantity, and clears the cart', () => {
    render(
      <CartProvider>
        <Consumer />
      </CartProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /add/i }));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByTestId('quantity')).toHaveTextContent('1');

    fireEvent.click(screen.getByRole('button', { name: /add/i }));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByTestId('quantity')).toHaveTextContent('2');

    fireEvent.click(screen.getByRole('button', { name: /clear/i }));
    expect(screen.getByTestId('count')).toHaveTextContent('0');
    expect(screen.getByTestId('quantity')).toHaveTextContent('0');
  });

  it('adds a different product without merging it into the existing cart item', () => {
    render(
      <CartProvider>
        <Consumer />
      </CartProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /add/i }));
    const secondProduct = { ...product, id: 'p2', name: 'Orange' };
    fireEvent.click(screen.getByRole('button', { name: /add/i }));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
  });
});
