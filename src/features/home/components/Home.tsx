import 'material-symbols/outlined.css'
import { AnimatePresence, motion, stagger } from 'motion/react'
import { useEffect, useState } from 'react'
import { useSettings } from '../../../context/Settings'
import {
  commands,
  type DirectoryListing_Serialize,
  type ExplorerError,
  type SidebarFolder
} from '../../../types/tauri'
import { Icon } from '../../../utils/components/Icon'
import { iconTable } from '../../stores/homeData'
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
  const [modalError, setModalError] = useState<string>()
  const [sidebarFolders, setSidebarFolders] = useState<SidebarFolder[]>()
  const [currentDirectory, setCurrentDirectory] = useState<string | null>(null)

  const { settings } = useSettings()
  const { showHiddenFiles } = settings

  const displayedDirectory =
    currentDirectory ??
    sidebarFolders?.find((folder) => folder.id === 'home')?.path ??
    ''

  const hiddenEntries =
    entries?.entries.filter((ent) => ent.is_hidden && ent.is_system) ?? []
  const normalEntries =
    entries?.entries.filter((ent) => !ent.is_hidden && !ent.is_system) ?? []

  const execute = async (path: string) => {
    try {
      const result = await commands.executeWithShell(path)
      if (result.status === 'error') setModalError(result.error)
    } catch (e) {
      setModalError(`An unexpected error has occured: ${e}`)
    }
  }

  const handleDoubleClick = (path: string, isDir: boolean) => {
    if (isDir) {
      setCurrentDirectory(path)
    } else {
      execute(path)
    }
  }

  console.log(modalError)

  useEffect(() => {
    let active = true
    setEntries(undefined)
    setError(undefined)

    const loadEntries = async () => {
      try {
        const result = await commands.listDir(currentDirectory)
        if (!active) return

        if (result.status === 'ok') {
          setEntries(result.data)
          setError(undefined)
        } else {
          setEntries(undefined)
          setError(result.error)
        }
      } catch (error) {
        if (active) {
          console.error('Failed to list directory', error)
        }
      }
    }

    void loadEntries()

    return () => {
      active = false
    }
  }, [currentDirectory])

  useEffect(() => {
    let active = true

    commands
      .listSidebarFolders()
      .then((folders) => {
        if (active) {
          setSidebarFolders(folders)
        }
      })
      .catch((error: unknown) => {
        if (active) {
          console.error('Failed to list sidebar folders', error)
        }
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <div className="w-full h-screen flex flex-col">
      <header className="p-4 border-b border-neutral-700">
        <AnimatePresence>
          {displayedDirectory ? (
            <motion.p
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {displayedDirectory}
            </motion.p>
          ) : (
            <p className="invisible">placeholder</p>
          )}
        </AnimatePresence>
      </header>
      <div className="w-full grid grid-cols-6 relative flex-1 min-h-0">
        <aside className="py-6 px-4 border-r border-neutral-700 rounded-r-3xl flex flex-col gap-2 text-sm">
          {sidebarFolders?.map((folder) => (
            <button
              onClick={() => setCurrentDirectory(folder.path)}
              key={folder.id}
              type="button"
              className="py-1.5 px-3 bg-neutral-900 rounded-md flex flex-row items-center gap-2 justify-start hover:bg-neutral-800 transition-colors duration-250 hover:text-purple-400"
            >
              <p className="text-neutral-50">{folder.label}</p>
              <Icon
                size={18}
                name={iconTable[folder.id as string]}
                className="ml-auto"
              ></Icon>
            </button>
          ))}
        </aside>
        <div className="col-start-2 col-span-100 flex flex-col p-6 overflow-y-scroll scrollbar-none min-h-0">
          <motion.div
            variants={entryListVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-1.5 relative z-40"
          >
            {normalEntries.map((entry) => (
              <FileEntry
                key={entry.path}
                entry={entry}
                onDoubleClick={handleDoubleClick}
              />
            ))}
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
                {hiddenEntries.map((entry) => (
                  <FileEntry
                    key={entry.path}
                    entry={entry}
                    onDoubleClick={handleDoubleClick}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
