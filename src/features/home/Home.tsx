import 'material-symbols/outlined.css'
import { AnimatePresence, motion, stagger } from 'motion/react'
import { useEffect, useState } from 'react'
import { useSettings } from '../../context/Settings'
import {
  commands,
  type DirectoryListing_Serialize,
  type ExplorerError
} from '../../types/tauri'
import { FileEntry } from './FileEntry'

const entryListVariants = {
  hidden: {
    opacity: 0
  },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: stagger(0.02)
    }
  }
}

export const Home = () => {
  const [entries, setEntries] = useState<DirectoryListing_Serialize>()
  const [error, setError] = useState<ExplorerError>()
  const [currentDirectory, setCurrentDirectory] = useState<string | null>(null)

  const { settings, setSettings } = useSettings()
  const { bytePrecision, showHiddenFiles } = settings

  const getEntries = async () => {
    const result = await commands.listDir(currentDirectory)

    if (result.status === 'ok') {
      setEntries(result.data)
    } else {
      setError(result.error)
    }
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: again, doesn't need the deps
  useEffect(() => {
    getEntries()
  }, [])

  return (
    <div className="w-full grid grid-cols-6 relative">
      <aside className="py-8 px-4 sticky top-0 self-start border-r h-screen border-neutral-700 rounded-r-3xl flex flex-col gap-2 text-sm"></aside>
      <div className="col-start-2 col-span-100 flex flex-col p-8">
        <motion.div
          variants={entryListVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-1.5 relative z-40"
        >
          {entries?.entries
            .filter((ent) => !ent.is_hidden && !ent.is_system)
            .map((entry) => (
              <FileEntry
                key={entry.path}
                entry={entry}
                bytePrecision={bytePrecision}
              />
            ))}
          <p>{error?.kind}</p>
        </motion.div>
        <AnimatePresence>
          {showHiddenFiles && (
            <motion.div
              variants={entryListVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="flex flex-col gap-1.5"
            >
              {entries?.entries
                .filter((ent) => ent.is_hidden && ent.is_system)
                .map((entry) => (
                  <FileEntry
                    key={entry.path}
                    entry={entry}
                    bytePrecision={bytePrecision}
                  />
                ))}
              <p>{error?.kind}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
