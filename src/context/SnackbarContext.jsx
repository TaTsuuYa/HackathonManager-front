import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'

const SnackbarContext = createContext(null)

export function SnackbarProvider({ children }) {
  const [state, setState] = useState({ open: false, message: '', severity: 'success' })

  const showSuccess = useCallback((message) => setState({ open: true, message, severity: 'success' }), [])
  const showError = useCallback((message) => setState({ open: true, message, severity: 'error' }), [])
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), [])

  const value = useMemo(() => ({ showSuccess, showError }), [showSuccess, showError])

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      <Snackbar
        open={state.open}
        autoHideDuration={4000}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={close} severity={state.severity} variant="filled" sx={{ width: '100%' }}>
          {state.message}
        </Alert>
      </Snackbar>
    </SnackbarContext.Provider>
  )
}

export function useSnackbar() {
  const context = useContext(SnackbarContext)
  if (!context) throw new Error('useSnackbar must be used within a SnackbarProvider')
  return context
}
