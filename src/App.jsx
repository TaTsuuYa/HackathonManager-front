import { useMemo } from 'react'
import { RouterProvider } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { enUS, frFR } from '@mui/x-date-pickers/locales'
import { getTheme } from './theme/theme'
import i18n from './i18n'
import { AuthProvider } from './context/AuthContext'
import { SnackbarProvider } from './context/SnackbarContext'
import { ColorModeProvider, useColorMode } from './context/ColorModeContext'
import { LanguageProvider, useLanguage } from './context/LanguageContext'
import router from './routes/router'

// adapterLocale controls date parsing/formatting (month names, week start);
// localeText controls the picker's own chrome (OK/Cancel/Today, a11y labels)
// — MUI X needs both, adapterLocale alone doesn't translate the picker UI.
const pickerLocaleText = {
  en: enUS.components.MuiLocalizationProvider.defaultProps.localeText,
  fr: frFR.components.MuiLocalizationProvider.defaultProps.localeText,
}

function ThemedApp() {
  const { mode } = useColorMode()
  const { language } = useLanguage()
  const theme = useMemo(() => getTheme(mode), [mode])

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LocalizationProvider
        dateAdapter={AdapterDayjs}
        adapterLocale={language}
        localeText={pickerLocaleText[language]}
      >
        <SnackbarProvider>
          <AuthProvider>
            <RouterProvider router={router} />
          </AuthProvider>
        </SnackbarProvider>
      </LocalizationProvider>
    </ThemeProvider>
  )
}

export default function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <LanguageProvider>
        <ColorModeProvider>
          <ThemedApp />
        </ColorModeProvider>
      </LanguageProvider>
    </I18nextProvider>
  )
}
