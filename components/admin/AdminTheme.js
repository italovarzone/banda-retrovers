'use client'

import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'

// Mesma paleta do site: escuro + dourado
export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#b89607', light: '#d6c25b', dark: '#90770d', contrastText: '#0b0d10' },
    secondary: { main: '#d6c25b', contrastText: '#0b0d10' },
    success: { main: '#4ade80', contrastText: '#0b0d10' },
    error: { main: '#f87171' },
    background: { default: '#0b0d10', paper: '#121417' },
    text: { primary: '#f1f5f9', secondary: '#9aa3ad' },
    divider: 'rgba(255,255,255,0.08)',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'var(--font-sans), Inter, system-ui, -apple-system, sans-serif',
    button: { textTransform: 'none', fontWeight: 700 },
    h5: { fontWeight: 800 },
    h6: { fontWeight: 800 },
    overline: { fontWeight: 700, letterSpacing: '0.08em' },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: 16 } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 12, paddingInline: 18 } },
    },
    MuiTextField: { defaultProps: { fullWidth: true, size: 'medium' } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiBottomNavigationAction: {
      styleOverrides: { root: { '&.Mui-selected': { color: '#d6c25b' } } },
    },
  },
})

export default function AdminTheme({ children }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  )
}
