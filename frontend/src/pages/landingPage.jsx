import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Container,
  Typography,
  Stack,
  Grid,
  Card,
  CardContent,
  CardActions,
} from "@mui/material";
import { getNurses } from "../utils/api";

export default function LandingPage() {
  const [nurses, setNurses] = useState([]);

  useEffect(() => {
    // Load a small list of nurses for the landing page (featured section)
    async function loadNurses() {
      try {
        const data = await getNurses();          // Fetch all nurses
        setNurses(data.slice(0, 5));             // Show only first 5 as "featured"
      } catch (err) {
        console.error("Failed to load nurses for landing page", err);
      }
    }

    loadNurses();
  }, []);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "rgba(255,255,255,0.85)",
        backdropFilter: "blur(2px)",
      }}
    >
      <Container maxWidth="lg" sx={{ flexGrow: 1, py: 6 }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h3" fontWeight={700} gutterBottom>
              Hire a Nurse,{" "}
              <Typography
                component="span"
                variant="h3"
                color="primary"
                fontWeight={700}
              >
                Whenever You Need
              </Typography>
            </Typography>

            <Typography variant="body1" color="text.secondary" mb={3}>
              Book experienced, verified nurses for home visits, check-ups,
              and follow-up care. Simple online booking, flexible slots, and
              professional support for you and your family.
            </Typography>

            <Stack direction="row" spacing={2} mb={3}>
              <Button
                variant="contained"
                color="primary"
                component={RouterLink}
                to="/register"
              >
                Get Started
              </Button>
              <Button
                variant="outlined"
                color="primary"
                component={RouterLink}
                to="/login"
              >
                Login
              </Button>
            </Stack>

            <Stack direction="row" spacing={4} flexWrap="wrap">
              <Box>
                <Typography variant="h5" fontWeight={700}>
                  1,200+
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Appointments booked
                </Typography>
              </Box>
              <Box>
                <Typography variant="h5" fontWeight={700}>
                  150+
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Verified nurses
                </Typography>
              </Box>
              <Box>
                <Typography variant="h5" fontWeight={700}>
                  4.9/5
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Average patient rating
                </Typography>
              </Box>
            </Stack>
          </Grid>

          <Grid item xs={12} md={6}>
            <Box
              sx={{
                width: "100%",
                borderRadius: 2,
                mt: 4,
              }}
            >
              <Typography variant="h6" fontWeight={600} gutterBottom>
                How it works
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={1}>
                1. Create your account as a patient or nurse.
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={1}>
                2. Patients can browse nurses, view their profiles, and check
                available time slots.
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={1}>
                3. Book a slot that fits your schedule and track your
                appointments from your dashboard.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                4. Nurses manage their availability and bookings in one simple
                place.
              </Typography>
            </Box>
          </Grid>
        </Grid>

        <Box mt={8}>
          <Typography variant="h5" fontWeight={600} gutterBottom>
            Featured Nurses
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            A glimpse of the professionals already registered on our platform.
          </Typography>

          {nurses.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Nurses will appear here once they register.
            </Typography>
          ) : (
            <Grid container spacing={3} justifyContent="center">
              {nurses.map((nurse) => {
                const profile = nurse.profile || {};
                return (
                  <Grid
                    item
                    xs={12}
                    sm={6}
                    md={4}
                    key={nurse.id}
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <Card
                      elevation={2}
                      sx={{
                        height: 300,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        width: "100%",
                        maxWidth: 320,
                      }}
                    >
                      <CardContent>
                        <Typography
                          variant="h6"
                          gutterBottom
                          sx={{
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {nurse.full_name}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                          sx={{
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {profile.qualifications || "Registered Nurse"}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          <strong>Location:</strong>{" "}
                          {profile.location || "Not specified"}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          <strong>Services:</strong>{" "}
                          {profile.services || "General care, home visits"}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          <strong>Modes:</strong>{" "}
                          {profile.consultation_modes || "Online / In-person"}
                        </Typography>
                      </CardContent>

                      <CardActions>
                        <Button size="small" component={RouterLink} to="/login">
                          View & Book
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Box>
      </Container>
    </Box>
  );
}
