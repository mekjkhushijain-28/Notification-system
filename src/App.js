import React, { useEffect, useState } from "react";
import "../node_modules/bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./components/login";
import SignUp from "./components/register";
import CustomerProfile from "./customer/profile-C";
import AdminDashboard from "./supportTeam/profile-ST";
import RoleRedirect from "./components/RoleRedirect";
import GenerateTicket from "./customer/generateTicket-C";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { auth, db } from "./components/firebase";
import { doc, getDoc } from "firebase/firestore";

/* ---------------- AUTH LAYOUT ---------------- */
function AuthLayout({ children }) {
  return (
    <div className="auth-wrapper">
      <div className="auth-inner">{children}</div>
    </div>
  );
}

/* ---------------- PROTECTED ROUTE ---------------- */
function ProtectedRoute({ children, allowedRoles }) {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        setAllowed(false);
        setLoading(false);
        return;
      }

      try {
        const userRef = doc(db, "Users", user.uid);
        const snap = await getDoc(userRef);

        if (!snap.exists()) {
          setAllowed(false);
        } else {
          const role = snap.data().role || "buyer";
          setAllowed(allowedRoles.includes(role));
        }
      } catch (err) {
        console.error("ProtectedRoute error:", err);
        setAllowed(false);
      } finally {
        setLoading(false);
      }
    });

    return () => {
      if (typeof unsub === "function") unsub();
    };
  }, [allowedRoles]);

  if (loading) return <p>Loading...</p>;
  if (!allowed) return <Navigate to="/login" replace />;

  return children;
}

/* ---------------- APP ---------------- */
function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => setUser(u));
    return () => {
      if (typeof unsub === "function") unsub();
    };
  }, []);

  return (
    <Router>
      <Routes>
        {/* -------- ROOT -------- */}
        <Route
          path="/"
          element={
            user ? (
              <Navigate to="/profile" replace />
            ) : (
              <AuthLayout>
                <Login />
              </AuthLayout>
            )
          }
        />

        {/* -------- AUTH -------- */}
        <Route
          path="/login"
          element={
            <AuthLayout>
              <Login />
            </AuthLayout>
          }
        />

        <Route
          path="/register"
          element={
            <AuthLayout>
              <SignUp />
            </AuthLayout>
          }
        />

        {/* -------- ROLE REDIRECT -------- */}
        <Route path="/profile" element={<RoleRedirect />} />

        {/* -------- BUYER -------- */}
        <Route
          path="/customer/profile"
          element={
            <ProtectedRoute allowedRoles={["buyer"]}>
              <CustomerProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/generate-ticket"
          element={
            <ProtectedRoute allowedRoles={["buyer"]}>
              <GenerateTicket />
            </ProtectedRoute>
          }
        />

        {/* -------- ADMIN -------- */}
        <Route
          path="/admin/profile"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>

      <ToastContainer />
    </Router>
  );
}

export default App;
