import React, { useEffect, useState } from "react";
import api, { getNurseBookings, updateBookingStatus } from "../utils/api";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Alert,
  CircularProgress,
  Chip,
  Select,
  MenuItem,
  FormControl,
  Button,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import PersonIcon from "@mui/icons-material/Person";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { formatSlotTime } from "../utils/dateFormatter";

export default function NurseDashboard() {
  const [bookings, setBookings] = useState([]);
  const [requests, setRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [reqLoading, setReqLoading] = useState(true);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadRequests() {
    try {
      setReqLoading(true);
      const res = await api.get("/api/availability/requests/nurse/me");
      setRequests(res.data);
    } catch (err) {
      setError("Failed to load requests");
    } finally {
      setReqLoading(false);
    }
  }
  useEffect(() => {
    if (message || error) {
      const timer = setTimeout(() => {
        setMessage("");
        setError("");
      }, 3000); // alert visible for 3 seconds

      return () => clearTimeout(timer);
    }
  },);
  async function handleRequest(id, action) {
    try {
      await api.post("/api/availability/requests/handle", {
        request_id: id,
        action,
      });
      loadRequests();
      setMessage(`Request ${action}ed!`);
    } catch (err) {
      setError("Failed to update request");
    }
  }

  async function loadBookings() {
    try {
      const data = await getNurseBookings();
      setBookings(data);
    } catch (err) {
      setError("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
    loadRequests();
  }, []);

  async function handleStatusChange(bookingId, newStatus) {
    try {
      await updateBookingStatus(bookingId, newStatus);
      setMessage("Booking updated!");

      setBookings((prev) =>
        prev.map((b) =>
          b.booking_id === bookingId ? { ...b, status: newStatus } : b
        )
      );
    } catch (err) {
      setError("Failed to update booking");
    }
  }

  const getChipColor = (status) => {
    switch (status) {
      case "confirmed":
        return "success";
      case "cancelled":
        return "error";
      case "completed":
        return "info";
      default:
        return "default";
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Nurse Dashboard
      </Typography>

      <Box sx={{ mb: 3, display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button
          component={RouterLink}
          to="/nurse/profile"
          variant="contained"
          startIcon={<PersonIcon />}
          sx={{ textTransform: "none", borderRadius: 99 }}
        >
          Edit my nurse profile
        </Button>

        <Button
          component={RouterLink}
          to="/nurse/slots"
          variant="outlined"
          startIcon={<CalendarMonthIcon />}
          sx={{ textTransform: "none", borderRadius: 99 }}
        >
          Manage my availability slots
        </Button>
      </Box>

      {message && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMessage("")}>
          {message}
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      <Typography variant="h6" sx={{ mt: 3 }}>
        Slot Requests
      </Typography>

      {reqLoading ? (
        <CircularProgress sx={{ mt: 2 }} />
      ) : requests.length === 0 ? (
        <Typography sx={{ mt: 1 }}>No slot requests.</Typography>
      ) : (
        <Paper sx={{ mt: 2, overflowX: "auto" }}>
          <Box sx={{ minWidth: 650 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Patient</TableCell>
                  <TableCell>Preferred Time</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {requests.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.patient.full_name}</TableCell>
                    <TableCell>
                      <strong>From:</strong> {formatSlotTime(r.preferred_start)} -{" "}
                      <strong>To:</strong> {formatSlotTime(r.preferred_end)}
                    </TableCell>
                    <TableCell>{r.status}</TableCell>
                    <TableCell>
                      {r.status === "pending" && (
                        <>
                          <Button onClick={() => handleRequest(r.id, "approve")}>
                            Approve
                          </Button>
                          <Button onClick={() => handleRequest(r.id, "reject")}>
                            Reject
                          </Button>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Paper>
      )}

      <Typography variant="h6" sx={{ mt: 4 }}>
        My Bookings
      </Typography>

      {loading ? (
        <CircularProgress sx={{ mt: 2 }} />
      ) : bookings.length === 0 ? (
        <Typography>No bookings yet.</Typography>
      ) : (
        <Paper sx={{ mt: 2, overflowX: "auto" }}>
          <Box sx={{ minWidth: 600 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Patient</TableCell>
                  <TableCell>Slot Time</TableCell>
                  <TableCell>Mode</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Update</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {bookings.map((b) => (
                  <TableRow key={b.booking_id}>
                    <TableCell>{b.patient?.full_name}</TableCell>
                    <TableCell>
                      <strong>From:</strong>{" "}
                      {formatSlotTime(b.slot?.start_time)}{" "}
                      - <strong>To:</strong>{" "}
                      {formatSlotTime(b.slot?.end_time)}
                    </TableCell>
                    <TableCell>{b.slot?.mode}</TableCell>
                    <TableCell>
                      <Chip
                        label={b.status}
                        color={getChipColor(b.status)}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <FormControl size="small" sx={{ minWidth: 140 }}>
                        <Select
                          value={b.status}
                          onChange={(e) =>
                            handleStatusChange(b.booking_id, e.target.value)
                          }
                        >
                          <MenuItem value="pending">Pending</MenuItem>
                          <MenuItem value="confirmed">Confirmed</MenuItem>
                          <MenuItem value="completed">Completed</MenuItem>
                          <MenuItem value="cancelled">Cancelled</MenuItem>
                        </Select>
                      </FormControl>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Paper>
      )}
    </Box>
  );
}
