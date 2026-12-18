import React from 'react';
import { useLocation } from 'react-router-dom';
import { AllPanelsExplorer } from '../components/AllPanelsExplorer';
import { useAlertConfirm } from '../context/AlertConfirmContext';

export function AllPanelsExplorerPage({ teachers = [] }) {
  const { state } = useLocation();
  const { showAlert } = useAlertConfirm();
  const initialPanelId = state?.panelId || 'principal-panel';

  return (
    <AllPanelsExplorer
      key={initialPanelId}
      initialPanelId={initialPanelId}
      teachers={teachers}
      onNotify={(msg) => showAlert(msg, 'success')}
    />
  );
}
