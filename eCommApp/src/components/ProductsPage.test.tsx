import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CartContext } from '../context/CartContext';
import ProductsPage from './ProductsPage';

const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);

const mockProducts = [
  {
    id: 'apple',
    name: 'Apple',
    price: 1.5,
    description: 'Fresh apple',
    image: 'apple.jpg',
    reviews: [],
    inStock: true,
  },
  {
    id: 'grapes',
    name: 'Grapes',
    price: 2.5,
    description: 'Sweet grapes',
    image: 'grapes.jpg',
    reviews: [],
    inStock: false,
  },
  {
    id: 'orange',
    name: 'Orange',
    price: 1.2,
    description: 'Juicy orange',
    image: 'orange.jpg',
    reviews: [],
    inStock: true,
  },
  {
    id: 'pear',
    name: 'Pear',
    price: 1.8,
    description: 'Sweet pear',
    image: 'pear.jpg',
    reviews: [],
    inStock: true,
  },
];

describe('ProductsPage', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const file = String(input).split('/').pop();
      const productMap: Record<string, typeof mockProducts[number]> = {
        'apple.json': mockProducts[0],
        'grapes.json': mockProducts[1],
        'orange.json': mockProducts[2],
        'pear.json': mockProducts[3],
      };
      const product = productMap[file ?? 'apple.json'] ?? mockProducts[0];
      return Promise.resolve({
        ok: true,
        json: async () => product,
      } as Response);
    });
  });

  it('loads products and adds one to the cart', async () => {
    const addToCart = vi.fn();

    render(
      <MemoryRouter>
        <CartContext.Provider value={{ cartItems: [], addToCart, clearCart: vi.fn() }}>
          <ProductsPage />
        </CartContext.Provider>
      </MemoryRouter>
    );

    expect(screen.getByText('Loading products...')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('Our Products')).toBeInTheDocument());

    fireEvent.click(screen.getAllByRole('button', { name: /add to cart/i })[0]);
    expect(addToCart).toHaveBeenCalledWith(expect.objectContaining({ name: 'Apple' }));
  });

  it('opens the review modal and submits a review', async () => {
    render(
      <MemoryRouter>
        <CartContext.Provider value={{ cartItems: [], addToCart: vi.fn(), clearCart: vi.fn() }}>
          <ProductsPage />
        </CartContext.Provider>
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Our Products')).toBeInTheDocument());
    fireEvent.click(screen.getAllByAltText('Apple')[0]);

    fireEvent.change(screen.getByPlaceholderText('Your name'), { target: { value: 'Ada' } });
    fireEvent.change(screen.getByPlaceholderText('Your review'), { target: { value: 'Excellent' } });
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    await waitFor(() => expect(screen.getByText('Ada')).toBeInTheDocument());
  });

  it('throws if the cart context is missing', () => {
    expect(() => render(
      <MemoryRouter>
        <ProductsPage />
      </MemoryRouter>
    )).toThrow('CartContext must be used within a CartProvider');
  });

  it('handles fetch failures without crashing', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false } as Response);

    render(
      <MemoryRouter>
        <CartContext.Provider value={{ cartItems: [], addToCart: vi.fn(), clearCart: vi.fn() }}>
          <ProductsPage />
        </CartContext.Provider>
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Our Products')).toBeInTheDocument());
    expect(screen.getByText('Our Products')).toBeInTheDocument();
  });
});
