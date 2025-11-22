import React, { useEffect, useState } from "react";
import { getNurseSlots, bookSlot } from "../utils/api";
import api from "../utils/api";
import { useParams } from "react-router-dom";

import {
  Box,
  Typography,
  Alert,
  CircularProgress,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  Paper,
  TextField,
  MenuItem,
} from "@mui/material";

export default function NurseSlotsPage() {
  const { nurseId } = useParams();

  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Slot request states
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [reqStart, setReqStart] = useState("");
  const [reqEnd, setReqEnd] = useState("");
  const [reqMode, setReqMode] = useState("online");

  const userRole = localStorage.getItem("userRole");
  const token = localStorage.getItem("token");

  useEffect(() => {
    async function loadSlots() {
      try {
        const data = await getNurseSlots(nurseId);
        setSlots(data);
      } catch (err) {
        console.error(err);
        setError("Failed to load slots");
      } finally {
        setLoading(false);
      }
    }

    loadSlots();
  }, [nurseId]);

  // ------------------------------------
  // BOOK SLOT
  // ------------------------------------
  async function handleBook(slotId) {
    setError("");
    setMessage("");

    if (!token) {
      setError("You must be logged in as a patient to book.");
      return;
    }

    try {
      const res = await bookSlot(slotId, token);

      setMessage(res.message || "Slot booked!");

      setSlots((prev) =>
        prev.map((s) => (s.id === slotId ? { ...s, is_booked: true } : s))
      );
    } catch (err) {
      console.error(err);
      setError(err.message || "Booking failed");
    }
  }

  // ------------------------------------
  // REQUEST SLOT (VALIDATIONS ADDED)
  // ------------------------------------
  async function submitSlotRequest() {
    setError("");
    setMessage("");

    if (!reqStart || !reqEnd) {
      setError("Please select both start and end time.");
      return;
    }

    const now = new Date();
    const startDate = new Date(reqStart);
    const endDate = new Date(reqEnd);

    if (startDate < now) {
      setError("Start time cannot be in the past.");
      return;
    }

    if (endDate <= startDate) {
      setError("End time must be AFTER the start time.");
      return;
    }

    try {
      await api.post("/api/availability/request", {
        nurse_id: nurseId,
        start_time: reqStart.replace("T", " "),
        end_time: reqEnd.replace("T", " "),
        mode: reqMode,
      });

      setMessage("Slot request sent successfully!");
      setShowRequestForm(false);
      setReqStart("");
      setReqEnd("");
    } catch (err) {
      console.error(err);
      setError("Failed to send request");
    }
  }

  // ------------------------------------
  // UI
  // ------------------------------------
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Available Slots
      </Typography>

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

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {/* No slots → allow slot request */}
      {!loading && slots.length === 0 && (
        <Box mt={3}>
          <Typography>No slots available.</Typography>

          {userRole === "patient" && (
            <Box mt={2}>
              <Button
                variant="contained"
                onClick={() => setShowRequestForm(true)}
              >
                Request a Slot
              </Button>
            </Box>
          )}
        </Box>
      )}

      {/* REQUEST SLOT FORM */}
      {showRequestForm && (
        <Paper sx={{ p: 2, mt: 3 }}>
          <Typography variant="h6">Request a Slot</Typography>

          <TextField
            fullWidth
            type="datetime-local"
            label="Preferred Start"
            value={reqStart}
            onChange={(e) => setReqStart(e.target.value)}
            sx={{ mt: 2 }}
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            type="datetime-local"
            label="Preferred End"
            value={reqEnd}
            onChange={(e) => setReqEnd(e.target.value)}
            sx={{ mt: 2 }}
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            select
            fullWidth
            label="Mode"
            sx={{ mt: 2 }}
            value={reqMode}
            onChange={(e) => setReqMode(e.target.value)}
          >
            <MenuItem value="online">Online</MenuItem>
            <MenuItem value="in-person">In-Person</MenuItem>
          </TextField>

          <Button variant="contained" sx={{ mt: 2 }} onClick={submitSlotRequest}>
            Submit Request
          </Button>
        </Paper>
      )}

      {/* AVAILABLE SLOTS TABLE */}
      {!loading && slots.length > 0 && (
        <Paper sx={{ mt: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Start</TableCell>
                <TableCell>End</TableCell>
                <TableCell>Mode</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {slots.map((slot) => (
                <TableRow key={slot.id}>
                  <TableCell>{slot.start_time}</TableCell>
                  <TableCell>{slot.end_time}</TableCell>
                  <TableCell>{slot.mode}</TableCell>
                  <TableCell>
                    {userRole !== "patient" ? (
                      <Typography variant="body2" color="text.secondary">
                        Only patients can book
                      </Typography>
                    ) : slot.is_booked ? (
                      <Typography variant="body2" color="text.secondary">
                        Already booked
                      </Typography>
                    ) : (
                      <Button
                        variant="contained"
                        size="small"
                        onClick={() => handleBook(slot.id)}
                      >
                        Book
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}
    </Box>
  );
}
