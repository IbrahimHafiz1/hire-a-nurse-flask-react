// src/pages/patientDashboard.jsx
import React, { useEffect, useState } from "react";
import { getPatientBookings } from "../utils/api";
import { Link } from "react-router-dom";

import {
  Box,
  Typography,
  Button,
  Paper,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Stack,
} from "@mui/material";
import { formatSlotTime } from "../utils/dateFormatter";

export default function PatientDashboard() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBookings() {
      try {
        const data = await getPatientBookings();
        setBookings(data);
      } catch (err) {
        console.error(err);
        setError("Failed to load bookings");
      } finally {
        setLoading(false);
      }
    }

    loadBookings();
  }, []);

  return (
    <Box p={3}>
      <Typography variant="h4" fontWeight="bold" mb={2}>
        Patient Dashboard
      </Typography>

      {/* Find Nurse Button */}
      <Button
        variant="contained"
        component={Link}
        to="/patient/find-nurses"
        sx={{ mb: 3 }}
      >
        Find a Nurse
      </Button>

      {/* Loading State */}
      {loading && (
        <Stack direction="row" alignItems="center" spacing={2}>
          <CircularProgress size={24} />
          <Typography>Loading your bookings…</Typography>
        </Stack>
      )}

      {/* Error Message */}
      {error && (
        <Typography color="error" mt={2}>
          {error}
        </Typography>
      )}

      {/* No Bookings Message */}
      {!loading && !error && bookings.length === 0 && (
        <Typography mt={2}>You have no bookings yet.</Typography>
      )}

      {/* Bookings Table */}
      {!loading && !error && bookings.length > 0 && (
        <TableContainer component={Paper} elevation={2} sx={{ mt: 2, overflowX: "auto" }}>
          <Box sx={{ minWidth: 650 }}>
            <Table >
              <TableHead>
                <TableRow>
                  <TableCell><strong>Nurse</strong></TableCell>
                  <TableCell><strong>Slot Time</strong></TableCell>
                  <TableCell><strong>Mode</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {bookings.map((b) => (
                  <TableRow key={b.booking_id}>
                    <TableCell>{b.nurse?.full_name || "Unknown"}</TableCell>

                    <TableCell>
                      From: {formatSlotTime(b.slot?.start_time)} To: {formatSlotTime(b.slot?.end_time)}
                    </TableCell>

                    <TableCell>{b.slot?.mode}</TableCell>

                    <TableCell>
                      <Chip
                        label={b.status}
                        color={
                          b.status === "confirmed"
                            ? "success"
                            : b.status === "cancelled"
                              ? "error"
                              : "default"
                        }
                        variant="outlined"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </TableContainer>
      )}
    </Box>
  );
}
