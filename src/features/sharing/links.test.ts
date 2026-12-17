import { expect, test } from 'vitest'
import { parseViewerAddress, pubkyAddress, viewerAddress } from './links'

const owner = '8pinxxgqs41n4aididenw5apqp1urfmzdztr8jt4abrkdn435ewo'

test('a public address round-trips through the viewer route', () => {
  const path = '/pub/pubky-drive/files/My Photos/ü%20#?.png'
  expect(pubkyAddress(owner, path)).toBe(`pubky${owner}${path}`)
  const address = viewerAddress(owner, path)
  expect(address).toBe(`pubky${owner}/pub/pubky-drive/files/My%20Photos/%C3%BC%2520%23%3F.png`)
  expect(parseViewerAddress(address)).toEqual({
    ownerZ32: owner,
    path,
  })
})

test('private and malformed addresses are rejected', () => {
  expect(parseViewerAddress(`pubky${owner}/priv/secret.txt`)).toBeUndefined()
  expect(parseViewerAddress('pubkyshort/pub/a.txt')).toBeUndefined()
  expect(parseViewerAddress(`pubky${owner}/pub/%E0%A4%A.txt`)).toBeUndefined()
})
