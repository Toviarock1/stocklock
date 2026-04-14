import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { CountdownTimer } from '../CountdownTimer';

describe('CountdownTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders MM:SS format', () => {
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000 + 30 * 1000).toISOString();
    render(<CountdownTimer expiresAt={expiresAt} onExpire={vi.fn()} />);
    expect(screen.getByText('05:30')).toBeInTheDocument();
  });

  it('counts down and updates display each second', () => {
    const expiresAt = new Date(Date.now() + 3000).toISOString();
    render(<CountdownTimer expiresAt={expiresAt} onExpire={vi.fn()} />);

    expect(screen.getByText('00:03')).toBeInTheDocument();

    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByText('00:02')).toBeInTheDocument();

    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByText('00:01')).toBeInTheDocument();
  });

  it('applies red text when under 60 seconds', () => {
    const expiresAt = new Date(Date.now() + 45 * 1000).toISOString(); // 45s
    render(<CountdownTimer expiresAt={expiresAt} onExpire={vi.fn()} />);
    const el = screen.getByText('00:45');
    expect(el.className).toMatch(/red/);
  });

  it('does not apply red text when over 60 seconds', () => {
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000).toISOString(); // 2 min
    render(<CountdownTimer expiresAt={expiresAt} onExpire={vi.fn()} />);
    const el = screen.getByText('02:00');
    expect(el.className).not.toMatch(/red/);
  });

  it('shows expiration message when timer hits zero', () => {
    const expiresAt = new Date(Date.now() + 1000).toISOString();
    render(<CountdownTimer expiresAt={expiresAt} onExpire={vi.fn()} />);

    act(() => { vi.advanceTimersByTime(2000); });

    expect(screen.getByText('Reservation expired')).toBeInTheDocument();
  });

  it('calls onExpire callback when timer hits zero', () => {
    const onExpire = vi.fn();
    const expiresAt = new Date(Date.now() + 1000).toISOString();
    render(<CountdownTimer expiresAt={expiresAt} onExpire={onExpire} />);

    act(() => { vi.advanceTimersByTime(2000); });

    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it('shows expiration message immediately for an already-expired date', () => {
    const expiresAt = new Date(Date.now() - 5000).toISOString();
    render(<CountdownTimer expiresAt={expiresAt} onExpire={vi.fn()} />);
    expect(screen.getByText('Reservation expired')).toBeInTheDocument();
  });
});
