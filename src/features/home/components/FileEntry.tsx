import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useSettings } from '../../../context/Settings'
import type { FileEntry_Serialize } from '../../../types/tauri'
import { Icon } from '../../../utils/components/Icon'
import { cn } from '../../../utils/ts/cn'
import { getFileIcon } from '../utils/fileIconCache'
import { convertFileSize } from '../utils/homeUtils'

const fileEntryVariants = {
  hidden: {
    opacity: 0,
    x: -5
  },
  visible: {
    opacity: 1,
    x: 0
  }
}

interface Props {
  entry: FileEntry_Serialize
  onDoubleClick: (path: string) => void
}

export const FileEntry = ({ entry, onDoubleClick }: Props) => {
  const [hovered, setHovered] = useState(false)
  const [fileIcon, setFileIcon] = useState<string | null>(null)

  const { settings } = useSettings()
  const { bytePrecision } = settings

  const isHidden = entry.is_hidden && entry.is_system
  const fileSize = convertFileSize(BigInt(entry.size_bytes), bytePrecision)
  const iconDescriptor = entry.icon_descriptor

  // biome-ignore lint/correctness/useExhaustiveDependencies: everything in the dependencies list can cause an icon change
  useEffect(() => {
    let active = true
    setFileIcon(null)

    getFileIcon(entry)
      .then((icon) => {
        if (active) {
          setFileIcon(icon)
        }
      })
      .catch((error: unknown) => {
        if (active) {
          console.error(`Failed to load icon for ${entry.path}`, error)
        }
      })

    return () => {
      active = false
    }
  }, [
    entry,
    entry.path,
    entry.is_dir,
    iconDescriptor.dummy_path,
    iconDescriptor.icon_cache_key,
    iconDescriptor.use_file_attrs
  ])

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onDoubleClick={() => {
        if (entry.is_dir) {
          onDoubleClick(entry.path)
        }
      }}
      variants={fileEntryVariants}
      className={cn(
        'py-1.5 px-4 rounded-md bg-neutral-900 transition-colors flex flex-row items-center gap-2 select-none',
        isHidden && 'text-neutral-400',
        hovered && 'file-entry bg-neutral-800/80'
      )}
    >
      {fileIcon ? (
        <img
          alt=""
          src={fileIcon}
          className="h-4 w-4 shrink-0 object-contain"
        />
      ) : (
        <Icon
          name={entry.is_dir ? 'folder' : 'article'}
          size={18}
          className="shrink-0"
        />
      )}
      <p>{`${entry.name.slice(0, 80)}${entry.name.length >= 80 ? '...' : ''}`}</p>
      <p className="font-mono ml-auto flex flex-row items-center gap-2 text-sm">
        {entry.is_dir ? 'Directory' : `${fileSize} ${bytePrecision}`}
      </p>
    </motion.div>
  )
}
