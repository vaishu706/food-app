import { createBrowserRouter } from 'react-router-dom'
import Root from './components/Root'
import Login from './components/Login'
import Signup from './components/Signup'
import DonorDashboard from './components/DonorDashboard'
import VolunteerDashboard from './components/VolunteerDashboard'
import NGODashboard from './components/NGODashboard'

export const router = createBrowserRouter([
    {
        path: "/",
        element: <Root />,
        children: [
            {
                index: true,
                element: <Login />,
            },
            {
                path: "signup",
                element: <Signup />,
            },
            {
                path: "donor",
                element: <DonorDashboard />,
            },
            {
                path: "volunteer",
                element: <VolunteerDashboard />,
            },
            {
                path: "ngo",
                element: <NGODashboard />,
            },
        ],
    },
])
