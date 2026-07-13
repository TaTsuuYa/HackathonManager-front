import { createTheme } from '@mui/material/styles'

// "Hackathon" brand: crimson (energy/urgency) + deep navy (focus/build),
// paired with a geometric display face for headings and a clean sans for body copy.
const brand = {
  primary: {
    main: '#E63946',
    dark: '#B22B36',
    light: '#F17B84',
    contrastText: '#ffffff',
  },
  secondary: {
    main: '#1D3557',
    dark: '#142640',
    light: '#3A5578',
    contrastText: '#ffffff',
  },
}

const paletteByMode = {
  light: {
    mode: 'light',
    ...brand,
    background: {
      default: '#F7F6F8',
      paper: '#FFFFFF',
    },
  },
  dark: {
    mode: 'dark',
    ...brand,
    background: {
      default: '#14151A',
      paper: '#1E2027',
    },
  },
}

export function getTheme(mode = 'light') {
  return createTheme({
    palette: paletteByMode[mode] ?? paletteByMode.light,
    shape: {
      borderRadius: 12,
    },
    typography: {
      fontFamily: '"Inter", "Segoe UI", Roboto, sans-serif',
      h1: { fontFamily: '"Space Grotesk", "Inter", sans-serif', fontWeight: 700 },
      h2: { fontFamily: '"Space Grotesk", "Inter", sans-serif', fontWeight: 700 },
      h3: { fontFamily: '"Space Grotesk", "Inter", sans-serif', fontWeight: 700 },
      h4: { fontFamily: '"Space Grotesk", "Inter", sans-serif', fontWeight: 700 },
      h5: { fontFamily: '"Space Grotesk", "Inter", sans-serif', fontWeight: 600 },
      h6: { fontFamily: '"Space Grotesk", "Inter", sans-serif', fontWeight: 600 },
      button: { fontFamily: '"Space Grotesk", "Inter", sans-serif', fontWeight: 600, textTransform: 'none' },
    },
    components: {
      // Menu/Dialog/Drawer/Popover all lock body scroll on open by adding a
      // compensating `padding-right` equal to the scrollbar width, meant to
      // be invisible. On a real (non-overlay) scrollbar this shows up as a
      // visible gap pushing content right — and it's redundant here since
      // `index.css` already guards against horizontal overflow globally.
      MuiModal: {
        defaultProps: {
          disableScrollLock: true,
        },
      },
      // Menu is built on Popover, which exposes its own disableScrollLock
      // prop and forwards an explicit value to the inner Modal — overriding
      // the MuiModal default above unless set here too.
      MuiPopover: {
        defaultProps: {
          disableScrollLock: true,
        },
      },
      MuiAppBar: {
        styleOverrides: {
          colorPrimary: {
            backgroundImage: 'linear-gradient(135deg, #9D1C24 0%, #E63946 55%, #1D3557 130%)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 999, paddingLeft: 20, paddingRight: 20 },
          outlined: { borderWidth: 1.5 },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            boxShadow:
              mode === 'dark' ? '0 2px 16px rgba(0, 0, 0, 0.4)' : '0 2px 16px rgba(230, 57, 70, 0.10)',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600 },
        },
      },
      MuiTextField: {
        defaultProps: {
          variant: 'outlined',
        },
      },
    },
  })
}

export default getTheme('light')
