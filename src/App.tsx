import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AppLayout } from "@/shared/components/Layout/AppLayout";
import Dashboard from "@/pages/Dashboard";
import DataIngestion from "@/pages/DataIngestion";
import OeeTrend from "@/pages/OeeTrend";
import DowntimeAnalysis from "@/pages/DowntimeAnalysis";
import ShiftComparison from "@/pages/ShiftComparison";
import TargetTracking from "@/pages/TargetTracking";
import HierarchyDrill from "@/pages/HierarchyDrill";
import ReportCenter from "@/pages/ReportCenter";
import EquipmentDetail from "@/pages/EquipmentDetail";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/data-ingestion" element={<DataIngestion />} />
          <Route path="/oee-trend" element={<OeeTrend />} />
          <Route path="/downtime-analysis" element={<DowntimeAnalysis />} />
          <Route path="/shift-comparison" element={<ShiftComparison />} />
          <Route path="/target-tracking" element={<TargetTracking />} />
          <Route path="/hierarchy-drill" element={<HierarchyDrill />} />
          <Route path="/report-center" element={<ReportCenter />} />
          <Route path="/equipment/:equipmentId" element={<EquipmentDetail />} />
        </Route>
      </Routes>
    </Router>
  );
}
