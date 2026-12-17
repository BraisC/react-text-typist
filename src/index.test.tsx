import { act, render } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Typer from './index';

const typedText = (container: HTMLElement) =>
  container.querySelector('span > span')?.textContent ?? '';

const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Typer', () => {
  it('types one character per typingSpeed', () => {
    const { container } = render(<Typer sentences={['hello']} typingSpeed={100} />);

    advance(0);
    expect(typedText(container)).toBe('h');

    advance(100);
    expect(typedText(container)).toBe('he');

    advance(200);
    expect(typedText(container)).toBe('hell');
  });

  it('keeps its pace when the parent re-renders with inline props', () => {
    let rerenderParent = () => {};

    const Parent = () => {
      const [, setCount] = useState(0);
      rerenderParent = () => setCount((c) => c + 1);
      // New array and callback on every render, as in most real-world usage.
      return <Typer sentences={['hello']} typingSpeed={100} onTypeFinish={() => {}} />;
    };

    const { container } = render(<Parent />);

    advance(0);
    advance(50);
    expect(typedText(container)).toBe('h');

    // Re-render halfway through an interval: a restarted loop would type early.
    act(() => rerenderParent());
    act(() => rerenderParent());
    advance(0);
    expect(typedText(container)).toBe('h');

    advance(50);
    expect(typedText(container)).toBe('he');

    advance(100);
    expect(typedText(container)).toBe('hel');
  });

  it('pauses, deletes and moves on to the next sentence', () => {
    const { container } = render(
      <Typer sentences={['ab', 'xy']} typingSpeed={100} deletingSpeed={10} pauseTime={500} />
    );

    advance(0);
    advance(100);
    expect(typedText(container)).toBe('ab');

    advance(400);
    expect(typedText(container)).toBe('ab');

    advance(2000);
    expect(typedText(container)).not.toBe('ab');
    expect(['', 'x', 'xy']).toContain(typedText(container));
  });

  it('calls onTypeFinish once when not looping', () => {
    const onTypeFinish = vi.fn();
    const { container } = render(
      <Typer sentences={['ab']} typingSpeed={100} loop={false} onTypeFinish={onTypeFinish} />
    );

    advance(5000);
    expect(typedText(container)).toBe('ab');
    expect(onTypeFinish).toHaveBeenCalledTimes(1);
  });

  it('clears all timers on unmount', () => {
    const { unmount } = render(<Typer sentences={['hello']} typingSpeed={100} />);

    advance(250);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
