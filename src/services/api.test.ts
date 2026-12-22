import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import axios from 'axios'
import AxiosMockAdapter from 'axios-mock-adapter'
import api from './api'
import tokenStore from './tokenStore'

const apiMock = new AxiosMockAdapter(api)
const axiosMock = new AxiosMockAdapter(axios)

describe('API authentication interceptor', () => {
  beforeEach(() => {
    apiMock.reset()
    axiosMock.reset()
    tokenStore.clearAccessToken()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('refreshes an expired access token and retries the original request', async () => {
    tokenStore.setAccessToken('expired-token')

    apiMock.onGet('/tasks').replyOnce(401)
    apiMock.onGet('/tasks').reply(200, {
      success: true,
      data: [],
    })

    axiosMock.onPost(/\/auth\/refresh$/).reply(200, {
      success: true,
      data: {
        accessToken: 'new-access-token',
      },
    })

    const response = await api.get('/tasks')

    expect(response.status).toBe(200)
    expect(tokenStore.getAccessToken()).toBe('new-access-token')
    expect(apiMock.history.get).toHaveLength(2)
    expect(apiMock.history.get[1].headers?.Authorization).toBe(
      'Bearer new-access-token',
    )
  })

  it('clears the token and dispatches an event when refresh fails', async () => {
    tokenStore.setAccessToken('expired-token')

    const sessionExpiredHandler = vi.fn()

    window.addEventListener(
      'auth:session-expired',
      sessionExpiredHandler,
    )

    apiMock.onGet('/tasks').reply(401)
    axiosMock.onPost(/\/auth\/refresh$/).reply(401, {
      message: 'Refresh session expired',
    })

    await expect(api.get('/tasks')).rejects.toThrow()

    expect(tokenStore.getAccessToken()).toBeNull()
    expect(sessionExpiredHandler).toHaveBeenCalledOnce()

    window.removeEventListener(
      'auth:session-expired',
      sessionExpiredHandler,
    )
  })

  it('does not retry the original request more than once', async () => {
    tokenStore.setAccessToken('expired-token')

    apiMock.onGet('/tasks').reply(401)
    apiMock.onGet('/tasks').reply(401)

    axiosMock.onPost(/\/auth\/refresh$/).reply(200, {
      success: true,
      data: {
        accessToken: 'new-access-token',
      },
    })

    await expect(api.get('/tasks')).rejects.toThrow()

    expect(axiosMock.history.post).toHaveLength(1)
    expect(apiMock.history.get).toHaveLength(2)
  })
})
