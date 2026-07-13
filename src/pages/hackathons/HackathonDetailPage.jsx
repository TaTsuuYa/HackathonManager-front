import { useState } from "react";
import { useParams, useNavigate, Link as RouterLink } from "react-router-dom";
import Box from "../../components/Box";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import { useHackathon } from "../../hooks/useHackathons";
import { useSubmissions } from "../../hooks/useSubmissions";
import { useAuth } from "../../context/AuthContext";
import { deleteHackathon } from "../../api/hackathons";
import {
  HackathonStatusLabels,
  HackathonStatusColors,
  RoleNames,
} from "../../utils/enums";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useSnackbar } from "../../context/SnackbarContext";
import { getCalendarUrl } from "../../utils/calender";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";

export default function HackathonDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { data: hackathon, loading, error } = useHackathon(id);
  // PageSize: 100 (the API max) so this display list isn't silently missing entries past page 1.
  const { data: submissions } = useSubmissions(
    { HackathonId: Number(id), PageSize: 100 },
    isAuthenticated,
  );
  const { showSuccess, showError } = useSnackbar();
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorAlert error={error} />;
  if (!hackathon) return null;

  const isAdmin = user?.role === RoleNames.Admin;

  async function handleDelete() {
    try {
      await deleteHackathon(id);
      showSuccess("Hackathon deleted.");
      navigate("/hackathons");
    } catch (err) {
      showError(err.message);
      setConfirmDelete(false);
    }
  }

  return (
    <div>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="start"
        mb={2}
        flexWrap="wrap"
        gap={2}
      >
        <Box>
          <Typography variant="h4">{hackathon.theme}</Typography>
          <Chip
            sx={{ mt: 1 }}
            label={HackathonStatusLabels[hackathon.status]}
            color={HackathonStatusColors[hackathon.status]}
          />
        </Box>
        {isAdmin && (
          <Box display="flex" gap={1}>
            <Button
              component={RouterLink}
              to={`/hackathons/${id}/edit`}
              variant="outlined"
              startIcon={<EditIcon />}
            >
              Edit
            </Button>
            <Button
              color="error"
              variant="outlined"
              onClick={() => setConfirmDelete(true)}
              startIcon={<DeleteIcon />}
            >
              Delete
            </Button>
          </Box>
        )}
      </Box>

      <Typography variant="body2" color="text.secondary" gutterBottom>
        {new Date(hackathon.startDate).toLocaleString()}
        {" — "}
        {new Date(hackathon.endDate).toLocaleString()}{" "}
        <Link
          href={getCalendarUrl(hackathon)}
          target="_blank"
          rel="noopener noreferrer"
          underline="hover"
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
        >
          <CalendarMonthIcon fontSize="inherit" />
          Open on Google Calendar
        </Link>
      </Typography>

      <Typography variant="h6" sx={{ mt: 3 }}>
        Rules
      </Typography>
      <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {hackathon.rules}
      </Typography>

      <Typography variant="h6" sx={{ mt: 3 }}>
        Evaluation criteria
      </Typography>
      <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {hackathon.evaluationCriteria}
      </Typography>

      {isAuthenticated && (
        <>
          <Divider sx={{ my: 3 }} />
          <Typography variant="h6" gutterBottom>
            Submissions
          </Typography>
          {submissions?.length === 0 && (
            <Typography color="text.secondary">No submissions yet.</Typography>
          )}
          <List>
            {submissions?.map((s) => (
              <ListItem
                key={s.id}
                secondaryAction={
                  <Button
                    component={RouterLink}
                    to={`/submissions/${s.id}`}
                    size="small"
                  >
                    View
                  </Button>
                }
              >
                <ListItemText
                  primary={s.title}
                  secondary={`Team #${s.teamId}`}
                />
              </ListItem>
            ))}
          </List>
        </>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete hackathon"
        description="This will permanently delete this hackathon. Continue?"
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onClose={() => setConfirmDelete(false)}
      />
    </div>
  );
}
