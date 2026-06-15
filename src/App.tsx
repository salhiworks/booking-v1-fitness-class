import { Routes, Route, Navigate } from "react-router-dom";
import PublicSite from "./pages/PublicSite";
import AdminRoot from "./pages/AdminRoot";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicSite />} />
      <Route path="/admin/*" element={<AdminRoot />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
