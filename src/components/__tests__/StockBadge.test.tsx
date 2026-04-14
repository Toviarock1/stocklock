import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StockBadge } from '../StockBadge';

describe('StockBadge', () => {
  it('shows "Sold Out" when availableStock is 0', () => {
    render(<StockBadge availableStock={0} />);
    expect(screen.getByText('Sold Out')).toBeInTheDocument();
  });

  it('applies red styling when availableStock is 0', () => {
    render(<StockBadge availableStock={0} />);
    const badge = screen.getByText('Sold Out');
    expect(badge.className).toMatch(/red/);
  });

  it('shows "X left" when availableStock is between 1 and 10', () => {
    render(<StockBadge availableStock={5} />);
    expect(screen.getByText('5 left')).toBeInTheDocument();
  });

  it('applies yellow styling when availableStock is between 1 and 10', () => {
    render(<StockBadge availableStock={10} />);
    const badge = screen.getByText('10 left');
    expect(badge.className).toMatch(/yellow/);
  });

  it('shows "X left" when availableStock is greater than 10', () => {
    render(<StockBadge availableStock={25} />);
    expect(screen.getByText('25 left')).toBeInTheDocument();
  });

  it('applies green styling when availableStock is greater than 10', () => {
    render(<StockBadge availableStock={11} />);
    const badge = screen.getByText('11 left');
    expect(badge.className).toMatch(/green/);
  });

  it('shows exactly "1 left" at the boundary', () => {
    render(<StockBadge availableStock={1} />);
    expect(screen.getByText('1 left')).toBeInTheDocument();
  });
});
