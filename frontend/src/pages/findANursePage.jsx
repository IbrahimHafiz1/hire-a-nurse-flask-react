import React, { useEffect, useState } from "react";
import { getNurses } from "../utils/api";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
} from "@mui/material";

export default function FindNursePage() {
  const [nurses, setNurses] = useState([]);
  const [loadingNurses, setLoadingNurses] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [selectedNurse, setSelectedNurse] = useState(null);

  useEffect(() => {
    // Loads nurses from API on page load
    async function loadNurses() {
      try {
        const data = await getNurses(); // Fetch list of nurses
        setNurses(data); // Store data in state
      } catch (err) {
        setError("Failed to load nurses"); // Set error for UI
      } finally {
        setLoadingNurses(false); // Stop loading state
      }
    }

    loadNurses();
  }, []);

  const openPopup = (nurse) => {
    // Opens modal with selected nurse information
    setSelectedNurse(nurse);
  };

  const closePopup = () => {
    // Closes modal popup
    setSelectedNurse(null);
  };

  const handleSelectNurse = (nurse) => {
    // Navigates user to selected nurse's availability page
    navigate(`/nurse/${nurse.id}/slots`);
  };

  return (
    <Box p={3}>
      <Typography variant="h4" fontWeight="bold" mb={2}>
        Find a Nurse
      </Typography>

      {loadingNurses && (
        <Box display="flex" alignItems="center" gap={2}>
          <CircularProgress size={24} />
          <Typography>Loading nurses…</Typography>
        </Box>
      )}

      {error && (
        <Box mt={2}>
          <Alert severity="error">{error}</Alert>
        </Box>
      )}

      {!loadingNurses && !error && nurses.length === 0 && (
        <Typography mt={2}>No nurses found.</Typography>
      )}

      {!loadingNurses && nurses.length > 0 && (
        <Grid container spacing={3} mt={1}>
          {nurses.map((nurse) => {
            const profile = nurse.profile || {};
            const hasProfile = !!profile.id;

            return (
              <Grid item xs={12} sm={6} md={4} key={nurse.id}>
                <Card
                  elevation={3}
                  onClick={() => openPopup(nurse)}
                  sx={{
                    height: "100%",
                    cursor: "pointer",
                    transition: "transform 0.25s ease, box-shadow 0.25s",
                    display: "flex",
                    flexDirection: "column",
                    "&:hover": {
                      transform: "translateY(-5px)",
                      boxShadow: 6,
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" gutterBottom>
                      {nurse.full_name}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      <strong>Email:</strong> {nurse.email}
                    </Typography>

                    {hasProfile ? (
                      <>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Location:</strong> {profile.location || "N/A"}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Qualifications:</strong>{" "}
                          {profile.qualifications || "N/A"}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Services:</strong> {profile.services || "N/A"}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Modes:</strong> {profile.consultation_modes}
                        </Typography>
                      </>
                    ) : (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ fontStyle: "italic", mt: 1 }}
                      >
                        Profile not completed yet.
                      </Typography>
                    )}
                  </CardContent>

                  <CardActions>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation(); // Prevents card click opening modal
                        handleSelectNurse(nurse); // Navigate to nurse's slots
                      }}
                    >
                      View Slots
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      <Dialog open={!!selectedNurse} onClose={closePopup} maxWidth="sm" fullWidth>
        {selectedNurse && (
          <>
            <DialogTitle>{selectedNurse.full_name}</DialogTitle>

            <DialogContent dividers>
              <Typography>
                <strong>Email:</strong> {selectedNurse.email}
              </Typography>

              {selectedNurse.profile ? (
                <>
                  <Typography sx={{ mt: 1 }}>
                    <strong>Location:</strong>{" "}
                    {selectedNurse.profile.location || "N/A"}
                  </Typography>
                  <Typography>
                    <strong>Qualifications:</strong>{" "}
                    {selectedNurse.profile.qualifications || "N/A"}
                  </Typography>
                  <Typography>
                    <strong>Services:</strong>{" "}
                    {selectedNurse.profile.services || "N/A"}
                  </Typography>
                  <Typography>
                    <strong>Consultation Modes:</strong>{" "}
                    <Chip
                      size="small"
                      color="info"
                      label={
                        selectedNurse.profile.consultation_modes === "both"
                          ? "Online + In-Person"
                          : selectedNurse.profile.consultation_modes
                      }
                    />
                  </Typography>
                  <Typography sx={{ mt: 2 }}>
                    <strong>Bio:</strong>{" "}
                    {selectedNurse.profile.bio || "No bio provided"}
                  </Typography>
                </>
              ) : (
                <Typography sx={{ mt: 2, fontStyle: "italic" }}>
                  No profile information available.
                </Typography>
              )}
            </DialogContent>

            <DialogActions>
              <Button onClick={closePopup}>Close</Button>
              <Button
                variant="contained"
                onClick={() => handleSelectNurse(selectedNurse)}
              >
                View Slots
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
