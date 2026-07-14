import { useState } from "react";
import { useParams, useNavigate, Link as RouterLink } from "react-router-dom";
import Box from "../../components/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Divider from "@mui/material/Divider";
import Table from "@mui/material/Table";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableFooter from "@mui/material/TableFooter";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import { useSubmission } from "../../hooks/useSubmissions";
import { useTeam } from "../../hooks/useTeams";
import { useEvaluations } from "../../hooks/useEvaluations";
import { useAuth } from "../../context/AuthContext";
import { deleteSubmission } from "../../api/submissions";
import { RoleNames } from "../../utils/enums";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useSnackbar } from "../../context/SnackbarContext";
import DeleteIcon from "@mui/icons-material/Delete";
import RateReviewIcon from "@mui/icons-material/RateReview";

const criteriaFields = [
  ["innovationScore", "Innovation"],
  ["technicalQualityScore", "Technical quality"],
  ["presentationQualityScore", "Presentation quality"],
  ["solutionPertinenceScore", "Solution pertinence"],
];

export default function SubmissionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: submission, loading, error } = useSubmission(id);
  const { data: team } = useTeam(submission?.teamId);
  const { data: evaluations } = useEvaluations({ SubmissionId: Number(id) });
  const { showSuccess, showError } = useSnackbar();
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorAlert error={error} />;
  if (!submission) return null;

  const canDelete = team && user?.id === team.leaderId;
  const isMentor = user?.role === RoleNames.Mentor;
  const alreadyEvaluated = evaluations?.some((ev) => ev.mentorId === user?.id);
  const canEvaluate = isMentor && !alreadyEvaluated;

  // Per-criterion average across all evaluations, then the final score is the
  // average of those criterion averages (not a raw average of every score).
  const criteriaAverages = evaluations?.length
    ? criteriaFields.map(([field, label]) => ({
        label,
        average:
          evaluations.reduce((sum, ev) => sum + ev[field], 0) /
          evaluations.length,
      }))
    : [];
  const finalScore = criteriaAverages.length
    ? criteriaAverages.reduce((sum, c) => sum + c.average, 0) /
      criteriaAverages.length
    : null;

  async function handleDelete() {
    try {
      await deleteSubmission(id);
      showSuccess("Submission deleted.");
      navigate("/submissions");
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
        <Typography variant="h4">{submission.title}</Typography>
        <Box display="flex" gap={1}>
          {canEvaluate && (
            <Button
              component={RouterLink}
              to={`/evaluations/new?submissionId=${submission.id}`}
              variant="contained"
              startIcon={<RateReviewIcon />}
            >
              Evaluate
            </Button>
          )}
          {canDelete && (
            <Button
              color="error"
              variant="outlined"
              onClick={() => setConfirmDelete(true)}
              startIcon={<DeleteIcon />}
            >
              Delete
            </Button>
          )}
        </Box>
      </Box>

      <Typography variant="body2" color="text.secondary" gutterBottom>
        <Link component={RouterLink} to={`/teams/${submission.teamId}`}>
          {team?.name ?? `Team #${submission.teamId}`}
        </Link>{" "}
        —{" "}
        <Link
          component={RouterLink}
          to={`/hackathons/${submission.hackathonId}`}
        >
          Hackathon #{submission.hackathonId}
        </Link>
      </Typography>

      <Typography variant="body1" sx={{ mt: 2, whiteSpace: "pre-wrap" }}>
        {submission.description}
      </Typography>

      <Typography sx={{ mt: 2, wordBreak: "break-all" }}>
        <Link href={submission.url} target="_blank" rel="noopener noreferrer">
          {submission.url}
        </Link>
      </Typography>

      <Divider sx={{ my: 3 }} />

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={1}
        flexWrap="wrap"
        gap={2}
      >
        <Typography variant="h6">Evaluations</Typography>
        {finalScore !== null && (
          <Typography variant="h6">
            Final score: {finalScore.toFixed(2)} / 10
          </Typography>
        )}
      </Box>
      {evaluations?.length === 0 && (
        <Typography color="text.secondary">Not evaluated yet.</Typography>
      )}
      {evaluations?.length > 0 && (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Mentor</TableCell>
                <TableCell>Innovation</TableCell>
                <TableCell>Technical</TableCell>
                <TableCell>Presentation</TableCell>
                <TableCell>Pertinence</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {evaluations.map((ev) => (
                <TableRow key={ev.id}>
                  <TableCell>{ev.mentorName}</TableCell>
                  <TableCell>{ev.innovationScore}</TableCell>
                  <TableCell>{ev.technicalQualityScore}</TableCell>
                  <TableCell>{ev.presentationQualityScore}</TableCell>
                  <TableCell>{ev.solutionPertinenceScore}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Average</TableCell>
                {criteriaAverages.map((c) => (
                  <TableCell key={c.label} sx={{ fontWeight: 600 }}>
                    {c.average.toFixed(2)}
                  </TableCell>
                ))}
              </TableRow>
            </TableFooter>
          </Table>
        </TableContainer>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete submission"
        description="This will permanently delete this submission. Continue?"
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onClose={() => setConfirmDelete(false)}
      />
    </div>
  );
}
