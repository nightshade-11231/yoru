import ReactDOM from 'react-dom/client'
import { Toaster } from 'sonner'
import App from './App'
import SettingsProvider from './context/Settings'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <SettingsProvider>
    <App />
    <Toaster position="bottom-center" richColors theme="dark"></Toaster>
  </SettingsProvider>
)
