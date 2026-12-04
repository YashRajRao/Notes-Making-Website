// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import JumpToBottomButton from '../src/components/Common/JumpToBottomButton';

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it.each([false, true])('scrolls only its modal and respects reduced motion (%s)', (reducedMotion) => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: reducedMotion })));
  const scrollTo = vi.fn();
  const focus = vi.fn();
  const submit = vi.fn((event) => event.preventDefault());
  render(<form onSubmit={submit}><JumpToBottomButton scrollRef={{ current: { scrollTo, scrollHeight: 3400 } }} targetRef={{ current: { focus } }} label="Jump to Create Concept" /></form>);
  fireEvent.click(screen.getByRole('button', { name: 'Jump to Create Concept' }));
  expect(scrollTo).toHaveBeenCalledWith({ top: 3400, behavior: reducedMotion ? 'instant' : 'smooth' });
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  expect(submit).not.toHaveBeenCalled();
});

it('safely ignores clicks when the scroll surface is not mounted', () => {
  render(<JumpToBottomButton scrollRef={{ current: null }} targetRef={{ current: null }} />);
  fireEvent.click(screen.getByRole('button', { name: 'Jump to bottom' }));
});

it('uses a touch-sized icon with an accessible name and tooltip, not visible text', () => {
  render(<JumpToBottomButton scrollRef={{ current: null }} targetRef={{ current: null }} />);
  const button = screen.getByRole('button', { name: 'Jump to bottom' });
  expect(button.textContent).toBe('');
  expect(button.getAttribute('title')).toBe('Jump to bottom');
  expect(button.querySelector('svg')).toBeTruthy();
  expect(button.className).toContain('h-11');
  expect(button.className).toContain('w-11');
});
