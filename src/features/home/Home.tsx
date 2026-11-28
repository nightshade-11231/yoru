import { useEffect, useState } from 'react'
import {
  commands,
  DirectoryListing_Serialize,
  ExplorerError
} from '../../types/tauri'

export const Home = () => {
  const [entries, setEntries] = useState<DirectoryListing_Serialize>()
  const [error, setError] = useState<ExplorerError>()

  const getEntries = async () => {
    const result = await commands.listDir(null)

    if (result.status === 'ok') {
      setEntries(result.data)
    } else {
      setError(result.error)
    }
  }

  useEffect(() => {
    getEntries()
  }, [])

  console.log(entries)

  return (
    <div className="w-full p-2">
      {entries?.entries.map((entry) => {
        return <div>{entry.name}</div>
      })}
      <p>{error?.kind}</p>
    </div>
  )
}
