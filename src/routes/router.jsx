import { createBrowserRouter } from 'react-router-dom'
import Layout from '../components/Layout'
import ProtectedRoute from '../components/ProtectedRoute'
import RoleGuard from '../components/RoleGuard'
import { RoleNames } from '../utils/enums'

import HomePage from '../pages/HomePage'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import ForbiddenPage from '../pages/ForbiddenPage'
import NotFoundPage from '../pages/NotFoundPage'

import HackathonsListPage from '../pages/hackathons/HackathonsListPage'
import HackathonDetailPage from '../pages/hackathons/HackathonDetailPage'
import HackathonFormPage from '../pages/hackathons/HackathonFormPage'

import TeamsListPage from '../pages/teams/TeamsListPage'
import TeamDetailPage from '../pages/teams/TeamDetailPage'
import TeamFormPage from '../pages/teams/TeamFormPage'

import SubmissionsListPage from '../pages/submissions/SubmissionsListPage'
import SubmissionDetailPage from '../pages/submissions/SubmissionDetailPage'
import SubmissionFormPage from '../pages/submissions/SubmissionFormPage'

import EvaluationsListPage from '../pages/evaluations/EvaluationsListPage'
import EvaluationDetailPage from '../pages/evaluations/EvaluationDetailPage'
import EvaluationFormPage from '../pages/evaluations/EvaluationFormPage'

import UsersListPage from '../pages/users/UsersListPage'
import UserFormPage from '../pages/users/UserFormPage'
import AccountPage from '../pages/account/AccountPage'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/403', element: <ForbiddenPage /> },

      { path: '/hackathons', element: <HackathonsListPage /> },
      { path: '/hackathons/:id', element: <HackathonDetailPage /> },

      { path: '/teams', element: <TeamsListPage /> },
      { path: '/teams/:id', element: <TeamDetailPage /> },

      {
        element: <ProtectedRoute />,
        children: [
          { path: '/hackathons/new', element: <RoleGuard allowedRoles={[RoleNames.Admin]} />, children: [{ index: true, element: <HackathonFormPage /> }] },
          { path: '/hackathons/:id/edit', element: <RoleGuard allowedRoles={[RoleNames.Admin]} />, children: [{ index: true, element: <HackathonFormPage /> }] },

          { path: '/teams/new', element: <TeamFormPage /> },
          { path: '/teams/:id/edit', element: <TeamFormPage /> },

          { path: '/submissions', element: <SubmissionsListPage /> },
          { path: '/submissions/:id', element: <SubmissionDetailPage /> },
          { path: '/submissions/new', element: <SubmissionFormPage /> },

          {
            element: <RoleGuard allowedRoles={[RoleNames.Mentor, RoleNames.Admin]} />,
            children: [
              { path: '/evaluations', element: <EvaluationsListPage /> },
              { path: '/evaluations/:id', element: <EvaluationDetailPage /> },
            ],
          },
          {
            element: <RoleGuard allowedRoles={[RoleNames.Mentor]} />,
            children: [{ path: '/evaluations/new', element: <EvaluationFormPage /> }],
          },

          {
            element: <RoleGuard allowedRoles={[RoleNames.Admin]} />,
            children: [
              { path: '/users', element: <UsersListPage /> },
              { path: '/users/new', element: <UserFormPage /> },
              { path: '/users/:id/edit', element: <UserFormPage /> },
            ],
          },

          { path: '/account', element: <AccountPage /> },
        ],
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default router
