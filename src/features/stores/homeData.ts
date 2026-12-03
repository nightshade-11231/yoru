import type { Precision } from '../../context/types/SettingTypes'

export const sizeTable: Record<Precision, number> = {
  B: 0,
  KB: 1,
  MB: 2,
  GB: 3,
  TB: 4
}

export const iconTable: Record<string, string> = {
  home: 'moon_stars',
  desktop: 'desktop_windows',
  documents: 'library_books',
  downloads: 'download',
  pictures: 'photo_library',
  music: 'album',
  videos: 'animated_images'
}
