import { createBrowserRouter } from 'react-router'
import { RootLayout } from './layouts/RootLayout'
import { ForecastPage } from './pages/ForecastPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { TodayPage } from './pages/TodayPage'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    children: [
      { index: true, Component: TodayPage },
      { path: 'forecast', Component: ForecastPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
])
