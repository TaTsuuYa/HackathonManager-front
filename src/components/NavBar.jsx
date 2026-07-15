import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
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
import TranslateIcon from "@mui/icons-material/Translate";
import { useAuth } from "../context/AuthContext";
import { useColorMode } from "../context/ColorModeContext";
import { useLanguage } from "../context/LanguageContext";
import { RoleNames } from "../utils/enums";

const navLinks = [
  { to: "/hackathons", labelKey: "nav.links.hackathons" },
  { to: "/teams", labelKey: "nav.links.teams" },
  { to: "/submissions", labelKey: "nav.links.submissions", auth: true },
  {
    to: "/evaluations",
    labelKey: "nav.links.evaluations",
    roles: [RoleNames.Mentor, RoleNames.Admin],
  },
  { to: "/users", labelKey: "nav.links.users", roles: [RoleNames.Admin] },
];

export default function NavBar() {
  const { t } = useTranslation();
  const { user, isAuthenticated, logout } = useAuth();
  const { mode, toggleMode } = useColorMode();
  const { language, setLanguage, supportedLanguages } = useLanguage();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [langAnchorEl, setLangAnchorEl] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const accountMenuOpen = !!anchorEl;
  const langMenuOpen = !!langAnchorEl;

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

  function handleLanguageSelect(code) {
    setLangAnchorEl(null);
    setLanguage(code);
  }

  const ModeIcon = mode === "dark" ? LightModeIcon : DarkModeIcon;
  const modeLabel = mode === "dark" ? t("nav.switchToLightMode") : t("nav.switchToDarkMode");

  return (
    <AppBar position="static">
      <Toolbar sx={{ gap: 2 }}>
        <IconButton
          color="inherit"
          onClick={() => setDrawerOpen(true)}
          aria-label={t("nav.openNavMenu")}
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
          {t("nav.brand")}
        </Typography>

        <Box sx={{ flexGrow: 1, display: { xs: "none", md: "flex" }, gap: 1 }}>
          {visibleLinks.map((link) => (
            <Button
              key={link.to}
              color="inherit"
              component={RouterLink}
              to={link.to}
            >
              {t(link.labelKey)}
            </Button>
          ))}
        </Box>

        <Tooltip title={t("nav.changeLanguage")}>
          <IconButton
            color="inherit"
            onClick={(e) => setLangAnchorEl(e.currentTarget)}
            aria-label={t("nav.changeLanguage")}
            aria-haspopup="true"
            aria-expanded={langMenuOpen ? "true" : undefined}
            aria-controls={langMenuOpen ? "language-menu" : undefined}
          >
            <TranslateIcon />
          </IconButton>
        </Tooltip>
        <Menu
          id="language-menu"
          anchorEl={langAnchorEl}
          open={langMenuOpen}
          onClose={() => setLangAnchorEl(null)}
        >
          {supportedLanguages.map((l) => (
            <MenuItem
              key={l.code}
              selected={l.code === language}
              onClick={() => handleLanguageSelect(l.code)}
            >
              {l.label}
            </MenuItem>
          ))}
        </Menu>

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
              aria-label={t("nav.accountMenu")}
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
                {user.displayName} ({t(`enums.roles.${user.role}`)})
              </MenuItem>
              <MenuItem
                component={RouterLink}
                to="/account"
                onClick={() => setAnchorEl(null)}
              >
                <ListItemIcon>
                  <ManageAccountsIcon fontSize="small" />
                </ListItemIcon>
                {t("nav.account")}
              </MenuItem>
              <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                {t("nav.logout")}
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
              {t("nav.login")}
            </Button>
            <Button
              color="inherit"
              variant="outlined"
              component={RouterLink}
              to="/register"
              startIcon={<PersonAddAlt1Icon />}
            >
              {t("nav.register")}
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
                  {t(`enums.roles.${user.role}`)}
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
                <ListItemText primary={t(link.labelKey)} />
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
            {supportedLanguages.map((l) => (
              <ListItemButton
                key={l.code}
                selected={l.code === language}
                onClick={() => handleLanguageSelect(l.code)}
              >
                <ListItemIcon>
                  <TranslateIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={l.label} />
              </ListItemButton>
            ))}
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
                  <ListItemText primary={t("nav.account")} />
                </ListItemButton>
                <ListItemButton onClick={handleLogout}>
                  <ListItemIcon>
                    <LogoutIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={t("nav.logout")} />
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
                  <ListItemText primary={t("nav.login")} />
                </ListItemButton>
                <ListItemButton
                  component={RouterLink}
                  to="/register"
                  onClick={() => setDrawerOpen(false)}
                >
                  <ListItemIcon>
                    <PersonAddAlt1Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={t("nav.register")} />
                </ListItemButton>
              </>
            )}
          </List>
        </Box>
      </Drawer>
    </AppBar>
  );
}
