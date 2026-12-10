import { cn } from 'cn'
import { useModal } from '@/utils/ts/useModal'
import 'material-symbols/outlined.css'
import { AnimatePresence, motion, stagger } from 'motion/react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { useSettings } from '../../../context/Settings'
import {
  commands,
  type DirectoryListing_Serialize,
  type ExplorerError,
  type SidebarFolder
} from '../../../types/tauri'
import { MSIcon } from '../../../utils/components/Icon'
import { iconTable } from '../../stores/homeData'
import { ExplorerErrorHandler } from './ExplorerErrorHandler'
import { FileEntry } from './FileEntry'

const GhostFibers = lazy(() => import('@/utils/components/GhostFibers'))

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
  const [modalError, setModalError] = useState<string | null>()
  const [sidebarFolders, setSidebarFolders] = useState<SidebarFolder[]>()
  const [userHostString, setUserHostString] = useState<string>()
  const [showPatternWaves, setShowPatternWaves] = useState(false)
  const [navigationHistory, setNavigationHistory] = useState<
    Array<string | null>
  >(() => {
    const saved = sessionStorage.getItem('navHst')
    const history = saved ? JSON.parse(saved) : []

    return history
  })
  const [navigationIndex, setNavigationIndex] = useState<number>(() => {
    const saved = sessionStorage.getItem('navIdx')
    const idx = saved ? (parseInt(saved, 10) ?? 0) : 0

    return idx
  })
  const [currentDirectory, setCurrentDirectory] = useState<string | null>(
    () => {
      const target =
        navigationHistory[navigationIndex] ??
        sidebarFolders?.find((folder) => folder.id === 'home')?.path ??
        null

      navigationHistory.push(target)

      return target
    }
  )

  const { settings } = useSettings()
  const { showHiddenFiles } = settings
  const { isOpen, open, close, ref } = useModal()

  const getUserHostString = async () => {
    const userHostArray = await commands.getUserInfo()

    setUserHostString(`${userHostArray[0]}@${userHostArray[1]}`)
  }

  const moveInHistory = (path: string | null, forward: boolean) => {
    const homePath = sidebarFolders?.find(
      (folder) => folder.id === 'home'
    )?.path
    const targetPath = path === homePath ? null : path
    const newIdx = forward
      ? navigationIndex + (navigationHistory.at(-1) !== targetPath ? 1 : 0)
      : Math.max(0, navigationIndex - 1)

    if (forward) {
      if (navigationHistory.at(-1) !== targetPath) {
        if (navigationIndex !== navigationHistory.length) {
          const currentHst = navigationHistory
          currentHst.splice(navigationIndex + 1)

          setNavigationHistory(currentHst)
        }

        navigationHistory.push(targetPath)
        setNavigationIndex(newIdx)
      }
    }

    if (!forward) setNavigationIndex(newIdx)

    setNavigationHistory(navigationHistory)
    setCurrentDirectory(navigationHistory[newIdx])
  }

  const moveInHistoryWithoutPush = () => {
    const newIdx = navigationIndex + 1

    setNavigationIndex(newIdx)
    setCurrentDirectory(navigationHistory[newIdx])
  }

  const execute = async (path: string) => {
    try {
      const result = await commands.executeWithShell(path)
      if (result.status === 'error') setModalError(result.error)
    } catch (e) {
      setModalError(`An unexpected error has occured: ${e}`)
    }
  }

  const handleDoubleClick = async (path: string, isDir: boolean) => {
    if (isDir) {
      moveInHistory(path, true)
    } else {
      execute(path)
    }
  }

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

  // biome-ignore lint/correctness/useExhaustiveDependencies: this should run once
  useEffect(() => {
    getUserHostString()
  }, [])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setShowPatternWaves(true), 150)
    return () => window.clearTimeout(timeoutId)
  }, [])

  useEffect(() => {
    sessionStorage.setItem('navIdx', String(navigationIndex))
    sessionStorage.setItem('navHst', JSON.stringify(navigationHistory))
  }, [navigationHistory, navigationIndex])

  const displayedDirectory =
    currentDirectory ??
    sidebarFolders?.find((folder) => folder.id === 'home')?.path ??
    ''

  const hiddenEntries =
    entries?.entries.filter((ent) => ent.is_hidden && ent.is_system) ?? []
  const normalEntries =
    entries?.entries.filter((ent) => !ent.is_hidden && !ent.is_system) ?? []

  const forwardNavigationDisabled =
    navigationHistory.indexOf(
      currentDirectory,
      navigationHistory.length - 1
    ) ===
    navigationHistory.length - 1
  const backwardNavigationDisabled =
    navigationHistory.length === 0 || navigationIndex === 0

  return (
    <div className="w-full h-screen">
      {showPatternWaves && (
        <Suspense fallback={null}>
          <GhostFibers
            glowColor="#8b5cf6"
            layers={3}
            twist={1.2}
            threads={72}
            fiberStyle="dots"
            depthOfField={0.85}
            hoverEffect="focus"
            intro
            mouseInteraction
            lineColor="#dfd1fc"
            secondaryColor="#6f4ac5"
            gradient="depth"
            waves={1}
            volume={0.7}
            spread={1}
            scale={1}
            rotation={18}
            perspective={0.65}
            density={1}
            thickness={1}
            tips={0}
            foldGlow={1}
            speed={0.5}
            flow={0.4}
            rollSpeed={0.15}
            focusDepth={0}
            particles={0.5}
            sparkle={0.5}
            glow={0.8}
            brightness={1}
            vignette={0.3}
            grain={0.06}
            mouseStrength={1}
            pulseOnClick
            lightMode={false}
          />
        </Suspense>
      )}
      <div className="absolute top-0 left-0 w-full max-h-screen h-full flex flex-col px-6">
        <header className="py-4 flex items-center gap-2 justify-center relative">
          <div className="flex flex-row items-center gap-2 absolute left-0">
            <button
              type="button"
              disabled={backwardNavigationDisabled}
              onClick={() => moveInHistory(null, false)}
              className={cn(
                'p-1.5 grid place-items-center bg-neutral-50/10 backdrop-blur-lg rounded-md shadow-neutral-50/15 w-fit shadow-2xl border-neutral-50/10 border hover:bg-neutral-50/15 transition-colors duration-250',
                backwardNavigationDisabled &&
                  'bg-neutral-50/5 border-neutral-50/5 text-neutral-400 hover:bg-neutral-50/5 hover:border-neutral-50/5 cursor-not-allowed'
              )}
            >
              <MSIcon name="arrow_back" size={18}></MSIcon>
            </button>
            <button
              type="button"
              disabled={forwardNavigationDisabled}
              onClick={moveInHistoryWithoutPush}
              className={cn(
                'p-1.5 grid place-items-center bg-neutral-50/10 backdrop-blur-lg rounded-md shadow-neutral-50/15 w-fit shadow-2xl border-neutral-50/10 border hover:bg-neutral-50/15 transition-colors duration-250',
                forwardNavigationDisabled &&
                  'bg-neutral-50/5 border-neutral-50/5 text-neutral-400 hover:bg-neutral-50/5 hover:border-neutral-50/5 cursor-not-allowed'
              )}
            >
              <MSIcon name="arrow_forward" size={18}></MSIcon>
            </button>
          </div>
          <motion.div
            layout
            className="py-2 px-4 bg-neutral-50/10 backdrop-blur-lg rounded-md shadow-neutral-50/15 w-fit shadow-2xl border-neutral-50/10 border overflow-x-clip"
          >
            <AnimatePresence>
              {displayedDirectory ? (
                <motion.p
                  layout="position"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <span className="font-mono text-neutral-400 font-bold">
                    {userHostString} •{' '}
                  </span>
                  {displayedDirectory}
                </motion.p>
              ) : (
                <p className="invisible">placeholder</p>
              )}
            </AnimatePresence>
          </motion.div>
        </header>
        <div className="w-full flex flex-row gap-6 flex-1 min-h-0 pb-4 h-full">
          <aside className="flex flex-col gap-2 max-w-60 w-full">
            {sidebarFolders?.map((folder) => (
              <button
                onClick={() => moveInHistory(folder.path, true)}
                key={folder.id}
                type="button"
                className="py-1.5 px-3 bg-neutral-50/10 backdrop-blur-lg border-neutral-50/10 border rounded-md flex flex-row items-center gap-2 justify-start hover:bg-neutral-50/15 transition-colors duration-250 hover:text-purple-400"
              >
                <p className="text-neutral-50">{folder.label}</p>
                <MSIcon
                  size={18}
                  name={iconTable[folder.id as string]}
                  className="ml-auto"
                ></MSIcon>
              </button>
            ))}
          </aside>
          <div
            className={cn(
              'flex flex-col overflow-y-scroll scrollbar-none min-h-0 flex-1 h-full items-center',
              error && 'justify-center'
            )}
          >
            {!error ? (
              <motion.div
                variants={entryListVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-col gap-1.5 relative z-40 w-full"
              >
                {normalEntries.map((entry) => (
                  <FileEntry
                    key={entry.path}
                    entry={entry}
                    onDoubleClick={handleDoubleClick}
                  />
                ))}
              </motion.div>
            ) : (
              <ExplorerErrorHandler
                explorerError={error}
              ></ExplorerErrorHandler>
            )}
            <AnimatePresence>
              {showHiddenFiles ? (
                !error ? (
                  <motion.div
                    variants={entryListVariants}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    className="flex flex-col gap-1.5 relative z-40 w-full"
                  >
                    {hiddenEntries.map((entry) => (
                      <FileEntry
                        key={entry.path}
                        entry={entry}
                        onDoubleClick={handleDoubleClick}
                      />
                    ))}
                  </motion.div>
                ) : (
                  <ExplorerErrorHandler
                    explorerError={error}
                  ></ExplorerErrorHandler>
                )
              ) : null}
            </AnimatePresence>
          </div>
        </div>
        <AnimatePresence>
          {modalError && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              type="button"
              onClick={() => setModalError(null)}
              className="flex flex-col gap-4 justify-center items-center w-full h-screen bg-neutral-950/50 backdrop-blur-lg absolute top-0 left-0 z-50"
            >
              <MSIcon name="bug_report" size={56}></MSIcon>
              <div className="flex flex-col gap-1 text-center">
                <h1 className="text-2xl font-bold">
                  Yoru encountered an error.
                </h1>
                <p>{modalError}</p>
              </div>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
