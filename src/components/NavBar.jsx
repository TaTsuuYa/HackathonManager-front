import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Box from "./Box";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Avatar from "@mui/material/Avatar";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import Tooltip from "@mui/material/Tooltip";
import MenuIcon from "@mui/icons-material/Menu";
import LoginIcon from "@mui/icons-material/Login";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import LogoutIcon from "@mui/icons-material/Logout";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import { useAuth } from "../context/AuthContext";
import { useColorMode } from "../context/ColorModeContext";
import { RoleNames } from "../utils/enums";

const navLinks = [
  { to: "/hackathons", label: "Hackathons" },
  { to: "/teams", label: "Teams" },
  { to: "/submissions", label: "Submissions", auth: true },
  {
    to: "/evaluations",
    label: "Evaluations",
    roles: [RoleNames.Mentor, RoleNames.Admin],
  },
  { to: "/users", label: "Users", roles: [RoleNames.Admin] },
];

export default function NavBar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { mode, toggleMode } = useColorMode();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const accountMenuOpen = !!anchorEl;

  const visibleLinks = navLinks.filter((link) => {
    if (link.auth && !isAuthenticated) return false;
    if (link.roles && !link.roles.includes(user?.role)) return false;
    return true;
  });

  function handleLogout() {
    setAnchorEl(null);
    setDrawerOpen(false);
    logout();
    navigate("/", { replace: true });
  }

  const ModeIcon = mode === "dark" ? LightModeIcon : DarkModeIcon;
  const modeLabel = mode === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <AppBar position="static">
      <Toolbar sx={{ gap: 2 }}>
        <IconButton
          color="inherit"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open navigation menu"
          sx={{ display: { xs: "inline-flex", md: "none" } }}
        >
          <MenuIcon />
        </IconButton>

        <Typography
          variant="h6"
          component={RouterLink}
          to="/"
          sx={{
            textDecoration: "none",
            color: "inherit",
            flexGrow: { xs: 1, md: 0 },
          }}
        >
          Hackathon Manager
        </Typography>

        <Box sx={{ flexGrow: 1, display: { xs: "none", md: "flex" }, gap: 1 }}>
          {visibleLinks.map((link) => (
            <Button
              key={link.to}
              color="inherit"
              component={RouterLink}
              to={link.to}
            >
              {link.label}
            </Button>
          ))}
        </Box>

        <Tooltip title={modeLabel}>
          <IconButton color="inherit" onClick={toggleMode} aria-label={modeLabel}>
            <ModeIcon />
          </IconButton>
        </Tooltip>

        {isAuthenticated ? (
          <Box sx={{ display: { xs: "none", md: "flex" } }}>
            <IconButton
              onClick={(e) => setAnchorEl(e.currentTarget)}
              size="small"
              aria-label="Account menu"
              aria-haspopup="true"
              aria-expanded={accountMenuOpen ? "true" : undefined}
              aria-controls={accountMenuOpen ? "account-menu" : undefined}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: "common.white",
                  color: "primary.main",
                }}
              >
                {user.displayName?.[0]?.toUpperCase()}
              </Avatar>
            </IconButton>
            <Menu
              id="account-menu"
              anchorEl={anchorEl}
              open={accountMenuOpen}
              onClose={() => setAnchorEl(null)}
            >
              <MenuItem disabled>
                {user.displayName} ({user.role})
              </MenuItem>
              <MenuItem
                component={RouterLink}
                to="/account"
                onClick={() => setAnchorEl(null)}
              >
                <ListItemIcon>
                  <ManageAccountsIcon fontSize="small" />
                </ListItemIcon>
                Account
              </MenuItem>
              <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </Box>
        ) : (
          <Box sx={{ display: { xs: "none", md: "flex" }, gap: 1 }}>
            <Button
              color="inherit"
              component={RouterLink}
              to="/login"
              startIcon={<LoginIcon />}
            >
              Login
            </Button>
            <Button
              color="inherit"
              variant="outlined"
              component={RouterLink}
              to="/register"
              startIcon={<PersonAddAlt1Icon />}
            >
              Register
            </Button>
          </Box>
        )}
      </Toolbar>

      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <Box sx={{ width: 260 }} role="presentation">
          {isAuthenticated && (
            <>
              <Box sx={{ px: 2, py: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {user.displayName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {user.role}
                </Typography>
              </Box>
              <Divider />
            </>
          )}
          <List>
            {visibleLinks.map((link) => (
              <ListItemButton
                key={link.to}
                component={RouterLink}
                to={link.to}
                onClick={() => setDrawerOpen(false)}
              >
                <ListItemText primary={link.label} />
              </ListItemButton>
            ))}
          </List>
          <Divider />
          <List>
            <ListItemButton onClick={toggleMode}>
              <ListItemIcon>
                <ModeIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={modeLabel} />
            </ListItemButton>
            {isAuthenticated ? (
              <>
                <ListItemButton
                  component={RouterLink}
                  to="/account"
                  onClick={() => setDrawerOpen(false)}
                >
                  <ListItemIcon>
                    <ManageAccountsIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Account" />
                </ListItemButton>
                <ListItemButton onClick={handleLogout}>
                  <ListItemIcon>
                    <LogoutIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Logout" />
                </ListItemButton>
              </>
            ) : (
              <>
                <ListItemButton
                  component={RouterLink}
                  to="/login"
                  onClick={() => setDrawerOpen(false)}
                >
                  <ListItemIcon>
                    <LoginIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Login" />
                </ListItemButton>
                <ListItemButton
                  component={RouterLink}
                  to="/register"
                  onClick={() => setDrawerOpen(false)}
                >
                  <ListItemIcon>
                    <PersonAddAlt1Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Register" />
                </ListItemButton>
              </>
            )}
          </List>
        </Box>
      </Drawer>
    </AppBar>
  );
}
