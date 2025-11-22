import React, { useEffect, useState } from "react";
import { createSlot, getMySlots, deleteSlot } from "../utils/api";
import {
  Box,
  Paper,
  TextField,
  Typography,
  Button,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Stack,
  Chip,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { formatSlotTime } from "../utils/dateFormatter";

export default function NurseSlotsManager() {
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [mode, setMode] = useState("online");

  const [slots, setSlots] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  async function loadSlots() {
    try {
      const data = await getMySlots();
      setSlots(data);
    } catch (err) {
      console.error(err);
      setMessageType("error");
      setMessage("Failed to load slots");
    }
  }

  useEffect(() => {
    loadSlots();
  }, []);


  function validateSlot(start, end) {
    const now = new Date();
    const startDate = new Date(start);
    const endDate = new Date(end);

    if (startDate < now) {
      return "Start time cannot be in the past.";
    }

    if (endDate <= startDate) {
      return "End time must be later than the start time.";
    }

    return null;
  }

  function formatDate(datetimeLocal) {
    if (!datetimeLocal) return "";
    return datetimeLocal.replace("T", " ");
  }

  // -----------------------------
  // HANDLE CREATE SLOT
  // -----------------------------
  async function handleCreate(e) {
    e.preventDefault();
    setMessage("");

    const validationError = validateSlot(startTime, endTime);
    if (validationError) {
      setMessageType("error");
      setMessage(validationError);
      return;
    }

    const formattedStart = formatDate(startTime);
    const formattedEnd = formatDate(endTime);

    try {
      await createSlot({
        start_time: formattedStart,
        end_time: formattedEnd,
        mode,
      });

      setMessageType("success");
      setMessage("Slot created!");

      setStartTime("");
      setEndTime("");
      setMode("online");

      loadSlots();
    } catch (err) {
      console.error(err);
      setMessageType("error");
      setMessage("Failed to create slot");
    }
  }

  // -----------------------------
  // HANDLE DELETE
  // -----------------------------
  async function handleDelete(slotId) {
    const confirmDelete = window.confirm("Are you sure you want to delete this slot?");
    if (!confirmDelete) return;

    try {
      const res = await deleteSlot(slotId);
      setMessageType("success");
      setMessage(res.message || "Slot deleted");
      loadSlots();
    } catch (err) {
      console.error(err);
      setMessageType("error");
      setMessage("Failed to delete slot");
    }
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Manage My Slots
      </Typography>

      {message && (
        <Alert severity={messageType} sx={{ mb: 2 }} onClose={() => setMessage("")}>
          {message}
        </Alert>
      )}

      {/* CREATE SLOT FORM */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" mb={2}>
          Add New Slot
        </Typography>

        <Box component="form" onSubmit={handleCreate}>
          <Stack spacing={2}>
            {/* START TIME */}
            <TextField
              label="Start Time"
              type="datetime-local"
              InputLabelProps={{ shrink: true }}
              value={startTime}
              inputProps={{
                min: new Date().toISOString().slice(0, 16), // block past times
              }}
              onChange={(e) => setStartTime(e.target.value)}
              required
              fullWidth
            />

            {/* END TIME */}
            <TextField
              label="End Time"
              type="datetime-local"
              InputLabelProps={{ shrink: true }}
              value={endTime}
              inputProps={{
                min: startTime || new Date().toISOString().slice(0, 16),
              }}
              onChange={(e) => setEndTime(e.target.value)}
              required
              fullWidth
            />

            {/* MODE */}
            <FormControl fullWidth>
              <InputLabel id="mode-label">Mode</InputLabel>
              <Select
                labelId="mode-label"
                label="Mode"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                <MenuItem value="online">Online</MenuItem>
                <MenuItem value="in-person">In-Person</MenuItem>
              </Select>
            </FormControl>

            <Button type="submit" variant="contained" size="large">
              Add Slot
            </Button>
          </Stack>
        </Box>
      </Paper>

      {/* SLOTS LIST */}
      <Typography variant="h6" gutterBottom>
        My Slots
      </Typography>

      {slots.length === 0 ? (
        <Typography variant="body2">No slots created yet.</Typography>
      ) : (
        <Paper sx={{ mt: 2, overflowX: "auto" }}>
          <Box sx={{ minWidth: 650 }}>
            <List>
              {slots.map((s) => (
                <ListItem
                  key={s.id}
                  secondaryAction={
                    !s.is_booked ? (
                      <IconButton
                        edge="end"
                        aria-label="delete"
                        onClick={() => handleDelete(s.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    ) : (
                      <Typography variant="body2" color="success.main">
                        Booked — cannot delete
                      </Typography>
                    )
                  }
                >
                  <ListItemText
                    primary={
                      <>
                        <strong>From:</strong> {formatSlotTime(s.start_time)} <br />
                        <strong>To:</strong> {formatSlotTime(s.end_time)}
                      </>
                    }
                    secondary={
                      <Chip
                        label={s.mode === "online" ? "Online" : "In-Person"}
                        color={s.mode === "online" ? "info" : "success"}
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        </Paper>
      )}
    </Box>
  );
}
