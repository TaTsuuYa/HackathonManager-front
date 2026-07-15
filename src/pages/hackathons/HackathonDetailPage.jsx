import { useState } from "react";
import { useParams, useNavigate, Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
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
import { HackathonStatusColors, RoleNames } from "../../utils/enums";
import { formatDateTime } from "../../utils/formatDate";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useSnackbar } from "../../context/SnackbarContext";
import { getCalendarUrl } from "../../utils/calender";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";

export default function HackathonDetailPage() {
  const { t, i18n } = useTranslation();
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
      showSuccess(t("hackathons.detail.deleted"));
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
            label={t(`enums.hackathonStatus.${hackathon.status}`)}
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
              {t("common.edit")}
            </Button>
            <Button
              color="error"
              variant="outlined"
              onClick={() => setConfirmDelete(true)}
              startIcon={<DeleteIcon />}
            >
              {t("common.delete")}
            </Button>
          </Box>
        )}
      </Box>

      <Typography variant="body2" color="text.secondary" gutterBottom>
        {formatDateTime(hackathon.startDate, i18n.language)}
        {" — "}
        {formatDateTime(hackathon.endDate, i18n.language)}{" "}
        <Link
          href={getCalendarUrl(hackathon)}
          target="_blank"
          rel="noopener noreferrer"
          underline="hover"
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
        >
          <CalendarMonthIcon fontSize="inherit" />
          {t("hackathons.detail.openOnGoogleCalendar")}
        </Link>
      </Typography>

      <Typography variant="h6" sx={{ mt: 3 }}>
        {t("hackathons.detail.rules")}
      </Typography>
      <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {hackathon.rules}
      </Typography>

      <Typography variant="h6" sx={{ mt: 3 }}>
        {t("hackathons.detail.evaluationCriteria")}
      </Typography>
      <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {hackathon.evaluationCriteria}
      </Typography>

      {isAuthenticated && (
        <>
          <Divider sx={{ my: 3 }} />
          <Typography variant="h6" gutterBottom>
            {t("hackathons.detail.submissions")}
          </Typography>
          {submissions?.length === 0 && (
            <Typography color="text.secondary">{t("hackathons.detail.noSubmissionsYet")}</Typography>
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
                    {t("common.view")}
                  </Button>
                }
              >
                <ListItemText
                  primary={s.title}
                  secondary={t("common.teamHash", { id: s.teamId })}
                />
              </ListItem>
            ))}
          </List>
        </>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title={t("hackathons.detail.deleteDialog.title")}
        description={t("hackathons.detail.deleteDialog.description")}
        confirmLabel={t("common.delete")}
        confirmColor="error"
        onConfirm={handleDelete}
        onClose={() => setConfirmDelete(false)}
      />
    </div>
  );
}
