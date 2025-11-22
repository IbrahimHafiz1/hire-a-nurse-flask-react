import React, { useEffect, useState } from "react";
import { getMyNurseProfile, saveMyNurseProfile } from "../utils/api";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Stack,
  CircularProgress,
} from "@mui/material";

export default function NurseProfilePage() {
  const [qualifications, setQualifications] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [services, setServices] = useState("");
  const [consultationModes, setConsultationModes] = useState("both");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      setError("");
      try {
        const data = await getMyNurseProfile();
        setQualifications(data.qualifications || "");
        setBio(data.bio || "");
        setLocation(data.location || "");
        setServices(data.services || "");
        setConsultationModes(data.consultation_modes || "both");
      } catch (err) {
        console.error(err);
        setError("Could not load profile (maybe not created yet).");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      await saveMyNurseProfile({
        qualifications,
        bio,
        location,
        services,
        consultation_modes: consultationModes,
      });
      setMessage("Profile saved successfully.");
    } catch (err) {
      console.error(err);
      setError("Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
      <Paper sx={{ p: 4, width: 600 }} elevation={3}>
        <Typography variant="h5" mb={2}>
          My Nurse Profile
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {message && (
          <Alert
            severity="success"
            sx={{ mb: 2 }}
            onClose={() => setMessage("")}
          >
            {message}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              label="Qualifications"
              fullWidth
              value={qualifications}
              onChange={(e) => setQualifications(e.target.value)}
            />

            <TextField
              label="Bio"
              multiline
              rows={3}
              fullWidth
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />

            <TextField
              label="Location"
              fullWidth
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />

            <TextField
              label="Services (comma separated)"
              placeholder="Home visits, wound care, checkups"
              fullWidth
              value={services}
              onChange={(e) => setServices(e.target.value)}
            />

            <FormControl fullWidth>
              <InputLabel id="consultation-label">
                Consultation Modes
              </InputLabel>
              <Select
                labelId="consultation-label"
                label="Consultation Modes"
                value={consultationModes}
                onChange={(e) => setConsultationModes(e.target.value)}
              >
                <MenuItem value="online">Online</MenuItem>
                <MenuItem value="in-person">In-person</MenuItem>
                <MenuItem value="both">Both</MenuItem>
              </Select>
            </FormControl>

            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              fullWidth
              sx={{ mt: 1 }}
            >
              {saving ? "Saving..." : "Save Profile"}
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
