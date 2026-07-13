import { Outlet } from 'react-router-dom'
import Container from '@mui/material/Container'
import Box from './Box'
import NavBar from './NavBar'

export default function Layout() {
  return (
    <Box display="flex" flexDirection="column" minHeight="100vh">
      <NavBar />
      <Container component="main" maxWidth="lg" sx={{ py: 4, flexGrow: 1 }}>
        <Outlet />
      </Container>
    </Box>
  )
}
