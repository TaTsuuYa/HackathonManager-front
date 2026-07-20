import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Button from "@mui/material/Button";
import { useHackathons } from "../hooks/useHackathons";
import { useTeams } from "../hooks/useTeams";
import { useSubmissions } from "../hooks/useSubmissions";
import { useEvaluations } from "../hooks/useEvaluations";
import { useAuth } from "../context/AuthContext";
import { HackathonStatus, RoleNames } from "../utils/enums";
import LoadingSpinner from "../components/LoadingSpinner";
import CardGridSkeleton from "../components/CardGridSkeleton";
import ErrorAlert from "../components/ErrorAlert";
import HackathonCard from "../components/HackathonCard";
import TeamCard from "../components/TeamCard";

export default function HomePage() {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const isMentor = user?.role === RoleNames.Mentor;
  const isAdmin = user?.role === RoleNames.Admin;
  const isParticipant = isAuthenticated && !isAdmin && !isMentor;

  const {
    data: hackathons,
    loading,
    error,
  } = useHackathons({ Status: HackathonStatus.Upcoming });

  const { data: myTeams, loading: myTeamsLoading } = useTeams(
    { MemberId: user?.id },
    isParticipant,
  );
  const myTeamIds = new Set((myTeams ?? []).map((team) => team.id));

  // PageSize: 100 (the API max) since these cross-reference the *complete*
  // set client-side rather than a single page of results.
  const { data: allSubmissions, loading: submissionsLoading } = useSubmissions(
    { PageSize: 100 },
    isParticipant || isMentor,
  );
  const mySubmissions = (allSubmissions ?? []).filter((s) =>
    myTeamIds.has(s.teamId),
  );

  const { data: allHackathons } = useHackathons({ PageSize: 100 }, isMentor);
  const { data: allEvaluations } = useEvaluations({ PageSize: 100 }, isMentor);
  const hackathonStatusById = new Map(
    (allHackathons ?? []).map((h) => [h.id, h.status]),
  );
  const myEvaluatedSubmissionIds = new Set(
    (allEvaluations ?? [])
      .filter((ev) => ev.mentorId === user?.id)
      .map((ev) => ev.submissionId),
  );
  const awaitingReview = isMentor
    ? (allSubmissions ?? []).filter(
        (s) =>
          hackathonStatusById.get(s.hackathonId) === HackathonStatus.Ended &&
          !myEvaluatedSubmissionIds.has(s.id),
      )
    : [];

  return (
    <div>
      <Typography variant="h3" gutterBottom>
        {t("home.brand")}
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mb: !isAdmin && !isMentor ? 1 : 4 }}>
        {t("home.tagline")}
      </Typography>
      {!isAdmin && !isMentor && (
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          {t("home.participantIntro")}
        </Typography>
      )}

      {isAuthenticated && !isAdmin && (
        <>
          {isParticipant && (
            <>
              <Typography variant="h5" gutterBottom>
                {t("home.yourTeams")}
              </Typography>
              {myTeamsLoading && <CardGridSkeleton count={3} />}
              {!myTeamsLoading && myTeams?.length === 0 && (
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                  {t("home.noTeamsYet")}
                </Typography>
              )}
              {!myTeamsLoading && myTeams?.length > 0 && (
                <Grid container spacing={2} sx={{ mb: 4 }}>
                  {myTeams.map((team) => (
                    <Grid key={team.id} size={{ xs: 12, sm: 6, md: 4 }}>
                      <TeamCard team={team} />
                    </Grid>
                  ))}
                </Grid>
              )}

              <Typography variant="h5" gutterBottom>
                {t("home.yourSubmissions")}
              </Typography>
              {submissionsLoading && <LoadingSpinner />}
              {!submissionsLoading && mySubmissions.length === 0 && (
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                  {t("home.noSubmissionsYet")}
                </Typography>
              )}
              {!submissionsLoading && mySubmissions.length > 0 && (
                <List sx={{ mb: 3 }}>
                  {mySubmissions.map((s) => (
                    <ListItem
                      key={s.id}
                      secondaryAction={
                        <Button component={RouterLink} to={`/submissions/${s.id}`} size="small">
                          {t("common.view")}
                        </Button>
                      }
                    >
                      <ListItemText
                        primary={s.title}
                        secondary={t("common.hackathonHash", { id: s.hackathonId })}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </>
          )}

          {isMentor && (
            <>
              <Typography variant="h5" gutterBottom>
                {t("home.awaitingYourReview")}
              </Typography>
              {awaitingReview.length === 0 && (
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                  {t("home.nothingAwaitingReview")}
                </Typography>
              )}
              {awaitingReview.length > 0 && (
                <List sx={{ mb: 3 }}>
                  {awaitingReview.map((s) => (
                    <ListItem
                      key={s.id}
                      secondaryAction={
                        <Button component={RouterLink} to={`/submissions/${s.id}`} size="small">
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
              )}
            </>
          )}

          <Divider sx={{ mb: 4 }} />
        </>
      )}

      <Typography variant="h5" gutterBottom>
        {t("home.upcomingHackathons")}
      </Typography>

      {loading && <CardGridSkeleton />}
      <ErrorAlert error={error} />

      {!loading && !error && hackathons?.length === 0 && (
        <Typography color="text.secondary">
          {t("home.noUpcomingHackathons")}
        </Typography>
      )}

      <Grid container spacing={2}>
        {hackathons?.map((h) => (
          <Grid key={h.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <HackathonCard hackathon={h} />
          </Grid>
        ))}
      </Grid>
    </div>
  );
}
