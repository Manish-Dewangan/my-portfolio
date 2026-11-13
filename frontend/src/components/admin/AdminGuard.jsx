import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const AdminGuard = ({ children }) => {
  const { admin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#04060a] flex flex-col items-center justify-center gap-4 text-slate-300">
        <div className="w-10 h-10 rounded-full border-2 border-white/15 border-t-[#22f2c8] animate-spin" />
        <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-slate-500">
          Verifying session...
        </p>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return children;
};

export default AdminGuard;
