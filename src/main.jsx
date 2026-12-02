import { StrictMode } from 'react'
import {Provider} from 'react-redux'
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import { createRoot } from 'react-dom/client'
import './index.css'
import { store } from './app/store.js'
import App from './App.jsx'
const queryClient=new QueryClient()
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
    <QueryClientProvider client={queryClient}>
    <App />
    </QueryClientProvider>
    </Provider>
  </StrictMode>,
)
