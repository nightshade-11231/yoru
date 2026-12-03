import { commands, type FileEntry_Serialize } from '../../../types/tauri'

const iconCache = new Map<string, Promise<string | null>>()
const maxCachedIcons = 1024
const dataUrlPrefix = 'data:image/png;base64,'

export const getFileIcon = (entry: FileEntry_Serialize) => {
  const descriptor = entry.icon_descriptor
  const cacheKey =
    descriptor.icon_cache_key ?? (entry.is_dir ? 'directory' : 'file:unknown')
  const cached = iconCache.get(cacheKey)

  if (cached) {
    iconCache.delete(cacheKey)
    iconCache.set(cacheKey, cached)
    return cached
  }

  let request: Promise<string | null>
  request = commands
    .getFileIconUrl(
      descriptor.dummy_path,
      cacheKey,
      entry.is_dir,
      descriptor.use_file_attrs
    )
    .then((result) => {
      if (result.status === 'error') {
        throw new Error(result.error)
      }

      if (result.data !== null && !result.data.startsWith(dataUrlPrefix)) {
        throw new Error('Icon command returned an invalid image data URL')
      }

      return result.data
    })
    .catch((error: unknown) => {
      if (iconCache.get(cacheKey) === request) {
        iconCache.delete(cacheKey)
      }
      throw error
    })

  iconCache.set(cacheKey, request)
  if (iconCache.size > maxCachedIcons) {
    const oldestKey = iconCache.keys().next().value
    if (oldestKey !== undefined) {
      iconCache.delete(oldestKey)
    }
  }

  return request
}
