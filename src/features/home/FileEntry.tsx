import { motion } from 'motion/react'
import { useState } from 'react'
import type { Precision } from '../../context/types/SettingTypes'
import type { FileEntry_Serialize } from '../../types/tauri'
import { cn } from '../../utils/ts/cn'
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

type Props = {
  entry: FileEntry_Serialize
  bytePrecision: Precision
}

export const FileEntry = ({ entry, bytePrecision }: Props) => {
  const [hovered, setHovered] = useState(false)
  const isHidden = entry.is_hidden && entry.is_system
  const fileSize = convertFileSize(BigInt(entry.size_bytes), bytePrecision)

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      variants={fileEntryVariants}
      className={cn(
        'py-1.5 px-2.5 rounded-md bg-neutral-900 transition-colors flex flex-row items-center gap-2',
        isHidden && 'text-neutral-400',
        hovered && 'file-entry bg-neutral-800/80'
      )}
    >
      <p className="font-hg">{`${entry.name.slice(0, 80)}${entry.name.length >= 80 ? '...' : ''}`}</p>
      <p className="font-mono ml-auto flex flex-row items-center gap-2">
        {fileSize}
      </p>
    </motion.div>
  )
}
