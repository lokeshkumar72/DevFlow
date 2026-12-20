import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import useLocalStorage from './useLocalStorage'

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns the initial value when storage is empty', () => {
    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'initial'),
    )

    expect(result.current[0]).toBe('initial')
  })

  it('loads an existing value from localStorage', () => {
    localStorage.setItem('test-key', JSON.stringify('saved value'))

    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'initial'),
    )

    expect(result.current[0]).toBe('saved value')
  })

  it('saves the initial value to localStorage', async () => {
    renderHook(() => useLocalStorage('test-key', 'initial'))

    await waitFor(() => {
      expect(localStorage.getItem('test-key')).toBe(
        JSON.stringify('initial'),
      )
    })
  })

  it('updates state and localStorage', async () => {
    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'initial'),
    )

    act(() => {
      result.current[1]('updated value')
    })

    expect(result.current[0]).toBe('updated value')

    await waitFor(() => {
      expect(localStorage.getItem('test-key')).toBe(
        JSON.stringify('updated value'),
      )
    })
  })

  it('uses the initial value when stored JSON is invalid', () => {
    localStorage.setItem('test-key', 'invalid-json')

    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'fallback'),
    )

    expect(result.current[0]).toBe('fallback')
  })
})
