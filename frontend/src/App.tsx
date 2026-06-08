import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Destinations from "./pages/Destinations";
import Destination from "./pages/Destination";
import RequestAccess from "./pages/RequestAccess";
import Partners from "./pages/Partners";
import Login from "./pages/Login";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ClientPortal from "./pages/portal/ClientPortal";
import PartnerPortal from "./pages/partner/PartnerPortal";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/destinations/:slug" element={<Destination />} />
          <Route path="/request-access" element={<RequestAccess />} />
          <Route path="/partners" element={<Partners />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/portal" element={<ProtectedRoute role="client"><ClientPortal /></ProtectedRoute>} />
          <Route path="/partner" element={<ProtectedRoute role="partner"><PartnerPortal /></ProtectedRoute>} />
          <Route path="*" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
