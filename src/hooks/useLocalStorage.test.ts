import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => localStorage.clear());

  it('použije výchozí hodnotu, když je úložiště prázdné', () => {
    const { result } = renderHook(() => useLocalStorage('k', 42));
    expect(result.current[0]).toBe(42);
  });

  it('načte uloženou hodnotu', () => {
    localStorage.setItem('k', JSON.stringify(7));
    const { result } = renderHook(() => useLocalStorage('k', 42));
    expect(result.current[0]).toBe(7);
  });

  it('při poškozeném JSON spadne zpět na výchozí hodnotu', () => {
    localStorage.setItem('k', '{rozbité');
    const { result } = renderHook(() => useLocalStorage('k', 42));
    expect(result.current[0]).toBe(42);
  });

  it('změnu hodnoty uloží do LocalStorage', () => {
    const { result } = renderHook(() => useLocalStorage('k', 1));
    act(() => result.current[1](5));
    expect(localStorage.getItem('k')).toBe('5');
  });
});
