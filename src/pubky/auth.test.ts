import { afterEach, expect, test, vi } from 'vitest'
import { openFromAccounts } from './auth'

const parent = 'https://accounts.test/authorize'
const callback = 'https://drive.test/auth/callback'
const sdk = vi.hoisted(() => ({
  redirectAuthFlow: vi.fn(),
  startRedirectAuthFlow: vi.fn(),
  completeRedirectAuthFlow: vi.fn(),
}))
vi.mock('./client', () => ({ pubky: sdk }))
vi.mock('../config', async (original) => ({
  ...(await original<typeof import('../config')>()),
  ACCOUNTS_URL: 'https://accounts.test/authorize',
  STORAGE_NAMESPACE: undefined,
}))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetAllMocks()
  localStorage.clear()
  sessionStorage.clear()
})

async function launch() {
  vi.stubGlobal('location', new URL(callback + '?launch=1'))
  sdk.startRedirectAuthFlow.mockResolvedValue({ authorizationUrl: parent + '?state=abc' })
  expect(await openFromAccounts()).toBe(parent + '?state=abc')
}

test('only a matching callback can select the SDK-saved Drive session', async () => {
  await launch()
  expect(sdk.startRedirectAuthFlow).toHaveBeenCalledWith(
    '/pub/pubky-drive/:rw,/priv/pubky-drive/:rw',
    {
      clientId: 'pubky-drive',
      parentAppUrl: parent,
      callbackUrl: callback,
    },
  )
  vi.stubGlobal('location', new URL(callback + '#state=other'))
  await expect(openFromAccounts()).rejects.toThrow()
  expect(sdk.completeRedirectAuthFlow).not.toHaveBeenCalled()

  vi.stubGlobal('location', new URL(callback + '#state=abc'))
  sdk.completeRedirectAuthFlow.mockResolvedValue({
    storedSession: { id: 'child', clientId: 'pubky-drive' },
  })
  await openFromAccounts()
  expect(localStorage.getItem('pubky-drive:session')).toBe('child')
  expect(sessionStorage.length).toBe(0)
})

test.each([401, 403])('a %i never starts another sign-in automatically', async (statusCode) => {
  await launch()
  vi.stubGlobal('location', new URL(callback + '#state=abc'))
  sdk.completeRedirectAuthFlow.mockRejectedValue({ data: { statusCode } })
  await expect(openFromAccounts()).rejects.toThrow()
  expect(sdk.startRedirectAuthFlow).toHaveBeenCalledTimes(1)
  expect(localStorage.length).toBe(0)
  await launch()
  expect(sdk.startRedirectAuthFlow.mock.lastCall?.[1].parentAppUrl).toBe(
    statusCode === 401 ? parent + '?prompt=login' : parent,
  )
})
