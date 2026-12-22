let accessToken: string | null = null

const tokenStore = {
  getAccessToken() {
    return accessToken
  },

  setAccessToken(token: string | null) {
    accessToken = token
  },

  clearAccessToken() {
    accessToken = null
  },
}

export default tokenStore
