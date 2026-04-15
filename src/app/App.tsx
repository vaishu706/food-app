import React from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from './routes'
import { Toaster } from './components/ui/sonner'

export default function App() {
    return (
        <React.StrictMode>
            <RouterProvider router={router} />
            <Toaster position="top-center" richColors />
        </React.StrictMode>
    )
}
