// SDK 0.18+ takes and returns plain paths, including literal percent signs.
import type { Path } from '@synonymdev/pubky'

/** A plain absolute Homeserver path. Folder paths end with `/`. */
export type StoragePath = Path

/** The two storage areas: `/pub/` is readable by anyone, `/priv/` only with authorization. */
export type Area = 'public' | 'private'

const AREA_PREFIXES: Record<Area, StoragePath> = {
  public: '/pub/',
  private: '/priv/',
}

export function areaPrefix(area: Area): StoragePath {
  return AREA_PREFIXES[area]
}

export function areaOfPath(path: StoragePath): Area {
  return path.startsWith(AREA_PREFIXES.public) ? 'public' : 'private'
}

export function isFolderPath(path: string) {
  return path.endsWith('/')
}

/** The last segment of a path, without the trailing slash of a folder. */
export function nameOf(path: string) {
  const trimmed = isFolderPath(path) ? path.slice(0, -1) : path
  return trimmed.slice(trimmed.lastIndexOf('/') + 1)
}

/** The folder that contains `path`. */
export function parentOf(path: StoragePath): StoragePath {
  const trimmed = isFolderPath(path) ? path.slice(0, -1) : path
  return trimmed.slice(0, trimmed.lastIndexOf('/') + 1) as StoragePath
}

export function childPath(folder: StoragePath, name: string, kind: 'file' | 'folder'): StoragePath {
  return `${folder}${name}${kind === 'folder' ? '/' : ''}` as StoragePath
}

/** Whether `path` is `folder` itself or anywhere below it. */
export function isWithin(path: string, folder: string) {
  return path.startsWith(folder)
}

/** Replaces the `from` prefix of `path` with `to`. Both prefixes must be folder paths. */
export function rebasePath(path: StoragePath, from: StoragePath, to: StoragePath): StoragePath {
  if (!isWithin(path, from)) throw new Error(`${path} isn't inside ${from}`)
  return `${to}${path.slice(from.length)}` as StoragePath
}

/**
 * Converts an entry URL returned by `list()` (`pubky://<public key>/<plain path>`) to a plain
 * path. Throws when the URL belongs to another user, because a listing must never refer to
 * someone else's files.
 */
export function pathFromListedUrl(url: string, ownerZ32: string): StoragePath {
  const prefix = `pubky://${ownerZ32}/`
  if (!url.startsWith(prefix)) {
    throw new Error('The homeserver listed a file of another user.')
  }
  return url.slice(prefix.length - 1) as StoragePath
}
