import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import AdminPage from './AdminPage';
import CheckoutModal from './CheckoutModal';
import Footer from './Footer';
import Header from './Header';
import HomePage from './HomePage';
import LoginPage from './LoginPage';
import ReviewModal from './ReviewModal';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('UI components', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
  });

  it('renders the header with navigation links', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /the daily harvest/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /home/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /products/i })).toHaveAttribute('href', '/products');
    expect(screen.getByRole('link', { name: /cart/i })).toHaveAttribute('href', '/cart');
  });

  it('renders the footer content', () => {
    render(<Footer />);
    expect(screen.getByText(/all rights reserved/i)).toBeInTheDocument();
  });

  it('renders the home page content', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(screen.getByText(/welcome to the the daily harvest/i)).toBeInTheDocument();
    expect(screen.getByText(/check out our products page/i)).toBeInTheDocument();
  });

  it('renders the app on the home route', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/welcome to the the daily harvest/i)).toBeInTheDocument();
  });

  it('renders the cart route through the app shell', () => {
    render(
      <MemoryRouter initialEntries={['/cart']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Your Cart')).toBeInTheDocument();
  });

  it('shows an error for invalid credentials and navigates on success', () => {
    const { rerender } = render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText('Username'), { target: { value: 'wrong' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'password' } });
    fireEvent.click(screen.getByRole('button', { name: /^login$/i }));
    expect(screen.getByText('Invalid credentials')).toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText('Username'), { target: { value: 'admin' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'admin' } });
    fireEvent.click(screen.getByRole('button', { name: /^login$/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/admin');
  });

  it('handles admin sale submission and reset', () => {
    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/set sale percent/i), { target: { value: '15' } });
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));
    expect(screen.getByText('All products are 15% off!')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /end sale/i }));
    expect(screen.getByText('No sale active.')).toBeInTheDocument();
  });

  it('shows validation feedback for invalid admin input', () => {
    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/set sale percent/i), { target: { value: 'abc' } });
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));
    expect(screen.getByText(/invalid input/i)).toBeInTheDocument();
  });

  it('renders checkout modal actions', () => {
    render(<CheckoutModal onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.getByRole('button', { name: /continue checkout/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /return to cart/i })).toBeInTheDocument();
  });

  it('renders review modal content and submits a review', () => {
    const onSubmit = vi.fn();
    const onClose = vi.fn();

    render(
      <ReviewModal
        product={{ id: '1', name: 'Test Product', price: 10, reviews: [], inStock: true }}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    );

    expect(screen.getByText(/reviews for test product/i)).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText('Your name'), { target: { value: 'Ada' } });
    fireEvent.change(screen.getByPlaceholderText('Your review'), { target: { value: 'Great product' } });
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ author: 'Ada', comment: 'Great product' }));
  });

  it('returns null when no product is passed to the review modal', () => {
    const { container } = render(<ReviewModal product={null} onClose={() => {}} onSubmit={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });
});
