import { describe, expect, test } from 'vitest'
import { nameOf, parentOf, pathFromListedUrl, rebasePath } from './paths'

describe('listed URLs', () => {
  const owner = 'eni8dxyat7i9ukbztpcokj61qzxqyjwiouhxi3joakh3oej3cyty'

  test('preserve plain names and literal percent sequences', () => {
    const path = '/pub/pubky-drive/files/My File ü%20%2F#?.txt'
    expect(pathFromListedUrl(`pubky://${owner}${path}`, owner)).toBe(path)
  })

  test('keep the trailing slash of folders', () => {
    expect(pathFromListedUrl(`pubky://${owner}/pub/x/photos/`, owner)).toBe('/pub/x/photos/')
  })

  test("of another user's files are rejected", () => {
    expect(() => pathFromListedUrl('pubky://someoneelse/pub/x/a.txt', owner)).toThrow()
  })
})

describe('path helpers', () => {
  test('name and parent of files and folders', () => {
    expect(nameOf('/pub/a/b.txt')).toBe('b.txt')
    expect(nameOf('/pub/a/b/')).toBe('b')
    expect(parentOf('/pub/a/b.txt')).toBe('/pub/a/')
    expect(parentOf('/pub/a/b/')).toBe('/pub/a/')
  })

  test('rebasing moves a path to another folder', () => {
    expect(rebasePath('/pub/a/b/c.txt', '/pub/a/', '/priv/z/')).toBe('/priv/z/b/c.txt')
    expect(() => rebasePath('/pub/q.txt', '/pub/a/', '/priv/z/')).toThrow()
  })
})
