import MuiBox from '@mui/material/Box'

// This MUI version's Box doesn't apply system-style shorthand props as CSS
// on its own. Layout props like `justifyContent`/`flexDirection` leak
// straight onto the underlying DOM node (React warns about them as unknown
// attributes); spacing props like `mb`/`px` are silently dropped instead —
// no warning, but no margin/padding either. This wrapper folds the full set
// of shorthand style props into `sx` itself, where they're always honored,
// so call sites can keep using them directly instead of every page
// hand-rolling an sx object.
const STYLE_PROP_NAMES = [
  'display',
  'flexDirection',
  'flexWrap',
  'flexGrow',
  'flexShrink',
  'justifyContent',
  'alignItems',
  'alignContent',
  'alignSelf',
  'justifyItems',
  'justifySelf',
  'order',
  'gap',
  'width',
  'height',
  'minWidth',
  'maxWidth',
  'minHeight',
  'maxHeight',
  'textAlign',
  'whiteSpace',
  'overflow',
  'position',
  'top',
  'left',
  'right',
  'bottom',
  'm',
  'mt',
  'mb',
  'ml',
  'mr',
  'mx',
  'my',
  'p',
  'pt',
  'pb',
  'pl',
  'pr',
  'px',
  'py',
]

export default function Box({ sx, ...props }) {
  const styleProps = {}
  const rest = {}

  for (const [key, value] of Object.entries(props)) {
    if (STYLE_PROP_NAMES.includes(key)) {
      styleProps[key] = value
    } else {
      rest[key] = value
    }
  }

  const mergedSx = Array.isArray(sx) ? [styleProps, ...sx] : [styleProps, sx]

  return <MuiBox sx={mergedSx} {...rest} />
}
