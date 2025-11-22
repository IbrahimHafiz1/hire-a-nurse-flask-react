import React, { useState } from "react";
import api from "../utils/api";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  TextField,
  Typography,
  Button,
  Alert,
  RadioGroup,
  Radio,
  FormControlLabel,
  FormLabel,
  FormControl,
  Stack,
} from "@mui/material";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("patient");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // 1) Register user
     await  api.post("api/auth/register", {
        full_name: fullName,
        email,
        password,
        role,
      });

      // 2) Auto-login immediately after registration
      const loginRes = await api.post("api/auth/login", {
        email,
        password,
      });

      const token = loginRes.data.access_token;
      const user = loginRes.data.user;

      if (!token || !user) {
        setError("Login failed after registration");
        return;
      }

      // 3) Save auth info
      localStorage.setItem("token", token);
      localStorage.setItem("userRole", user.role);
      localStorage.setItem("userId", user.id);
      localStorage.setItem("userName", user.full_name);

      // 4) Redirect based on role
      if (user.role === "nurse") {
        navigate("/nurse/dashboard");
      } else {
        navigate("/patient/dashboard");
      }
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || err?.message || "Registration failed");
    }
  };

  return (
    <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
      <Paper elevation={3} sx={{ p: 4, width: 380 }}>
        <Typography variant="h5" textAlign="center" mb={2}>
          Create Account
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleRegister}>
          <Stack spacing={2}>
            <TextField
              label="Full Name"
              fullWidth
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />

            <TextField
              label="Email"
              type="email"
              fullWidth
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <TextField
              label="Password"
              type="password"
              fullWidth
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <FormControl>
              <FormLabel>Role</FormLabel>
              <RadioGroup
                row
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <FormControlLabel
                  value="patient"
                  control={<Radio />}
                  label="Patient"
                />
                <FormControlLabel
                  value="nurse"
                  control={<Radio />}
                  label="Nurse"
                />
              </RadioGroup>
            </FormControl>

            <Button type="submit" variant="contained" fullWidth>
              Create Account
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
