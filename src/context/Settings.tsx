import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useState
} from 'react'
import type { Settings, SettingsContextType } from './types/SettingTypes'

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined
)
const initSettings: Settings = {
  bytePrecision: 'MB',
  showHiddenFiles: false
}

export default function SettingsProvider({
  children
}: {
  children: ReactNode
}) {
  const [settings, setSettings] = useState<Settings>(initSettings)

  const reset = () => setSettings(initSettings)

  // biome-ignore lint/correctness/useExhaustiveDependencies: just isnt needed
  const contextValue = useMemo(
    () => ({
      settings,
      setSettings,
      reset
    }),
    [settings]
  )

  return <SettingsContext value={contextValue}>{children}</SettingsContext>
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (!context)
    throw new Error('SettingsContext must be used in a SettingsProvider')
  return context
}
