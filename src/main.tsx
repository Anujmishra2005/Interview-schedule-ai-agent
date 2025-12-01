import { createRoot } from 'react-dom/client'
import { ThemeProvider } from 'next-themes'
import App from './App.tsx'
import './index.css'
import { registerServiceWorker } from './serviceWorkerRegistration'

createRoot(document.getElementById('root')!).render(
	<ThemeProvider attribute="class">
		<App />
	</ThemeProvider>
)

// Register service worker in production or when explicitly enabled via env
if (import.meta.env.PROD || import.meta.env.VITE_ENABLE_PWA === 'true') {
	registerServiceWorker()
}
