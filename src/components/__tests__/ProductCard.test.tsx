import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../test/renderWithProviders';
import { ProductCard } from '../ProductCard';
import { makeProduct } from '../../test/factories';

describe('ProductCard', () => {
  it('renders the product name as a link to the detail page', () => {
    const product = makeProduct({ id: 'prod-42', name: 'Rare Watch' });
    renderWithProviders(<ProductCard product={product} />);
    const link = screen.getByRole('link', { name: /rare watch/i });
    expect(link).toHaveAttribute('href', '/product/prod-42');
  });

  it('renders the formatted price', () => {
    const product = makeProduct({ price: '249.99' });
    renderWithProviders(<ProductCard product={product} />);
    expect(screen.getByText('$249.99')).toBeInTheDocument();
  });

  it('renders the product description', () => {
    const product = makeProduct({ description: 'One-of-a-kind vintage item.' });
    renderWithProviders(<ProductCard product={product} />);
    expect(screen.getByText('One-of-a-kind vintage item.')).toBeInTheDocument();
  });

  it('shows a green stock badge for high availability (>10)', () => {
    const product = makeProduct({ availableStock: 50 });
    renderWithProviders(<ProductCard product={product} />);
    const badge = screen.getByText('50 left');
    expect(badge.className).toMatch(/green/);
  });

  it('shows a yellow stock badge for low availability (1-10)', () => {
    const product = makeProduct({ availableStock: 7 });
    renderWithProviders(<ProductCard product={product} />);
    const badge = screen.getByText('7 left');
    expect(badge.className).toMatch(/yellow/);
  });

  it('shows "Sold Out" badge and disabled reserve button when stock is 0', () => {
    const product = makeProduct({ availableStock: 0 });
    renderWithProviders(<ProductCard product={product} />);
    // Both the badge and the button say "Sold Out"
    const soldOutEls = screen.getAllByText('Sold Out');
    expect(soldOutEls.length).toBeGreaterThanOrEqual(2);
    const btn = screen.getByRole('button', { name: /sold out/i });
    expect(btn).toBeDisabled();
  });

  it('shows the reserve button for in-stock items', () => {
    const product = makeProduct({ availableStock: 5 });
    renderWithProviders(<ProductCard product={product} />);
    expect(screen.getByRole('button', { name: /reserve/i })).toBeInTheDocument();
  });
});
