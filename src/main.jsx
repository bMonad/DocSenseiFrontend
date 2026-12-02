import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'

import { router } from './app/router.jsx'
import ToastProvider from './Components/ui/ToastProvider.jsx'

import "./styles/base.css";
import "./styles/App.css";
import "./styles/home.css";
import "./styles/LoadingScreen.css"
import "./styles/workspace.css";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  </StrictMode>,
)
