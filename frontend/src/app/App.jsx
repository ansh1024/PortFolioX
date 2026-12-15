import { BrowserRouter, Route, Routes } from 'react-router-dom';
import LandingPage from '../pages/LandingPage.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import SectionPlaceholder, { RouteNotFound } from '../pages/SectionPlaceholder.jsx';
import { dashboardSections } from './dashboardSections.js';
import AuthLayout from '../layouts/AuthLayout.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import RegistrationPlaceholder from '../pages/RegistrationPlaceholder.jsx';
import OverviewPage from '../pages/OverviewPage.jsx';
import IpoTrackerPage from '../pages/IpoTrackerPage.jsx';
import MutualFundsPage from '../pages/MutualFundsPage.jsx';
import SipHoldingsPage from '../pages/SipHoldingsPage.jsx';
import RiskAssessmentPage from '../pages/RiskAssessmentPage.jsx';
import ProfilePage from '../pages/ProfilePage.jsx';
import DecisionJournalPage from '../pages/DecisionJournalPage.jsx';
import IpoScoringPage from '../pages/IpoScoringPage.jsx';
import ProtectedRoute from '../components/auth/ProtectedRoute.jsx';

export default function App() {
  return (
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegistrationPlaceholder />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardLayout />}>
              {dashboardSections.map(section =>
                  section.path ? (
                      <Route
                          key={section.path}
                          path={section.path}
                          element={
                            section.path === 'ipo-tracker' ? <IpoTrackerPage /> :
                                section.path === 'mutual-funds' ? <MutualFundsPage /> :
                                    section.path === 'sip-holdings' ? <SipHoldingsPage /> :
                                        section.path === 'risk-assessment' ? <RiskAssessmentPage /> :
                                            section.path === 'ipo-scoring' ? <IpoScoringPage /> :
                                                section.path === 'decision-journal' ? <DecisionJournalPage /> :
                                                    section.path === 'profile' ? <ProfilePage /> :
                                                        <SectionPlaceholder section={section} />
                          }
                      />
                  ) : (
                      <Route key="overview" index element={<OverviewPage />} />
                  )
              )}
              <Route path="*" element={<RouteNotFound />} />
            </Route>
          </Route>

          <Route path="*" element={<RouteNotFound />} />
        </Routes>
      </BrowserRouter>
  );
}