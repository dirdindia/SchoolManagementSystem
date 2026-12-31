import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ExamPortalProvider } from './context/ExamPortalContext';
import { getStoredExamAuth, clearExamAuth } from './services/api';

import { LoginPage } from './pages/LoginPage';
import { ExamDashboardPage } from './pages/ExamDashboardPage';
import { ExamSetupPage } from './pages/ExamSetupPage';
import { DatesheetPage } from './pages/DatesheetPage';
import { HallTicketsPage } from './pages/HallTicketsPage';
import { MarksControlPage } from './pages/MarksControlPage';
import { ModerationPage } from './pages/ModerationPage';
import { ResultsReportCardsPage } from './pages/ResultsReportCardsPage';
import { ExamPlaceholderPage } from './pages/ExamPlaceholderPage';

export function App() {
  const [auth, setAuth] = useState(() => getStoredExamAuth());

  const handleLogout = () => {
    clearExamAuth();
    setAuth(null);
  };

  return (
    <BrowserRouter>
      {!auth?.token ? (
        <Routes>
          <Route path="/login" element={<LoginPage onLoginSuccess={setAuth} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      ) : (
        <ExamPortalProvider auth={auth} onLogout={handleLogout}>
          <Layout>
            <Routes>
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="/" element={<ExamDashboardPage />} />
              <Route path="/exam-setup" element={<ExamSetupPage />} />
              <Route path="/datesheet" element={<DatesheetPage />} />
              <Route path="/hall-tickets" element={<HallTicketsPage />} />
              <Route path="/marks-control" element={<MarksControlPage />} />
              <Route path="/moderation" element={<ModerationPage />} />
              <Route path="/results" element={<ResultsReportCardsPage mode="results" />} />
              <Route path="/report-cards" element={<ResultsReportCardsPage mode="report-cards" />} />
              <Route path="/seating" element={<ExamPlaceholderPage />} />
              <Route path="/invigilation" element={<ExamPlaceholderPage />} />
              <Route path="/paper-vault" element={<ExamPlaceholderPage />} />
              <Route path="/reeval" element={<ExamPlaceholderPage />} />
              <Route path="/coscholastic" element={<ExamPlaceholderPage />} />
              <Route path="/board-loc" element={<ExamPlaceholderPage />} />
              <Route path="/analytics" element={<ExamPlaceholderPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </ExamPortalProvider>
      )}
    </BrowserRouter>
  );
}

export default App;
