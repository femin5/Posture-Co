
import { Navigate, Outlet } from "react-router-dom";
import { isAdminAuthenticated } from "../services/adminAuth";

export default function AdminProtectedRoute() {
  return isAdminAuthenticated() ? (
    <Outlet />
  ) : (
    <Navigate to="/admin/login" replace />
  );
}
