import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";

export default function RoleRedirect() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unSub = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        setLoading(false);
        navigate("/login");
        return;
      }
      try {
        const docRef = doc(db, "Users", user.uid);
        const snap = await getDoc(docRef);
        const data = snap.exists() ? snap.data() : {};
        const role = data.role || "buyer";
        if (role === "admin") {
          navigate("/admin/profile");
        } else {
          navigate("/customer/profile");
        }
      } catch (err) {
        console.error("RoleRedirect error:", err);
        navigate("/customer/profile");
      } finally {
        setLoading(false);
      }
    });
    return () => unSub && unSub();
  }, [navigate]);

  if (loading) return <p>Loading...</p>;
  return null;
}