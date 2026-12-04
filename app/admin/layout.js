import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter'
import AdminTheme from '@/components/admin/AdminTheme'

export const metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }) {
  return (
    <AppRouterCacheProvider>
      <AdminTheme>{children}</AdminTheme>
    </AppRouterCacheProvider>
  )
}
