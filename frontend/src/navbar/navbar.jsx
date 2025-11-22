import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Button,
  Typography,
  Stack,
  Box
} from "@mui/material";

export default function Navbar() {
  const location = useLocation();

  // Store token & role from localStorage
  const [auth, setAuth] = useState({
    token: localStorage.getItem("token"),
    role: localStorage.getItem("userRole"),
  });

  useEffect(() => {
    // Keeps auth state synced with localStorage on route changes or manual updates
    const syncAuth = () => {
      setAuth({
        token: localStorage.getItem("token"),
        role: localStorage.getItem("userRole"),
      });
    };

    // Initial sync
    syncAuth();

    // Listen for auth updates triggered manually (e.g., login/logout)
    window.addEventListener("authChanged", syncAuth);

    // Cleanup listener on unmount
    return () => window.removeEventListener("authChanged", syncAuth);
  }, [location]);

  // Clears session and forces UI update + redirect
  const handleLogout = () => {
    localStorage.clear();
    window.dispatchEvent(new Event("authChanged"));
    window.location.href = "/login";
  };

  return (
    <AppBar position="static" color="primary">
      <Toolbar>
        <Box
          component={Link}
          to="/"
          sx={{
            display: "flex",
            alignItems: "center",
            textDecoration: "none",
            flexGrow: 1,
            color: "white",
          }}
        >
          <img
            src="/logo192.png"
            alt="App Logo"
            style={{
              height: 40,
              marginRight: 12,
              borderRadius: 6,
            }}
          />
          <Typography
            component={Link}
            to="/"
            variant="h6"
            sx={{ color: "white", textDecoration: "none", flexGrow: 1 }}
          >
            Hire a Nurse
          </Typography>
        </Box>

        {!auth.token && (
          <Stack direction="row" spacing={2}>
            <Button color="inherit" component={Link} to="/login">
              Login
            </Button>
            <Button color="inherit" component={Link} to="/register">
              Register
            </Button>
          </Stack>
        )}

        {auth.role === "nurse" && (
          <Button color="inherit" component={Link} to="/nurse/dashboard">
            Nurse Dashboard
          </Button>
        )}

        {auth.role === "patient" && (
          <Button color="inherit" component={Link} to="/patient/dashboard">
            Patient Dashboard
          </Button>
        )}

        {auth.token && (
          <Button
            color="inherit"
            variant="outlined"
            onClick={handleLogout}
            sx={{ ml: 2 }}
          >
            Logout
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}
