import { createBrowserRouter } from 'react-router-dom'

import { RootLayout } from './components/layout/root-layout'
import { LandingPage } from './components/dashboard/landing-page'
import { DashboardPage } from './components/dashboard/dashboard-page'

export const routeTree = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <LandingPage />,
      },
      {
        path: '/dashboard',
        element: <DashboardPage />,
      },
    ],
  },
])

