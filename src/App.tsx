import { Navigate, Route, Routes } from 'react-router-dom';
import { SopRunPage } from './pages/SopRunPage';

export function App() {
  return (
    <Routes>
      <Route path="/sop/runs/:runId" element={<SopRunPage />} />
      <Route path="*" element={<Navigate to="/sop/runs/run-1001" replace />} />
    </Routes>
  );
}
