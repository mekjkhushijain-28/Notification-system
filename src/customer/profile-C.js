import React, { useEffect, useState } from "react";
import { auth, db } from "../components/firebase";
import {
  collection,
  onSnapshot,
  doc,
  runTransaction,
  addDoc,
} from "firebase/firestore";
import { toast } from "react-toastify";

function BuyerMedicines() {
  const [medicines, setMedicines] = useState([]);

  // 🔹 Load medicines in realtime
  useEffect(() => {
    const unsubMeds = onSnapshot(collection(db, "medicines"), (snap) => {
      setMedicines(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => unsubMeds();
  }, []);

  // 🔹 Take medicine safely (no negative stock)
  async function takeMedicine(med) {
    const medRef = doc(db, "medicines", med.id);

    try {
      await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(medRef);

        if (!snap.exists()) {
          throw new Error("NOT_FOUND");
        }

        const currentQty = snap.data().quantity ?? 0;

        if (currentQty <= 0) {
          throw new Error("OUT_OF_STOCK");
        }

        transaction.update(medRef, {
          quantity: currentQty - 1,
        });
      });

      toast.success("Medicine taken successfully", {
        position: "top-center",
      });
    } catch (err) {
      if (err.message === "OUT_OF_STOCK") {
        toast.error("Medicine is out of stock", {
          position: "bottom-center",
        });
      } else {
        toast.error("Failed to take medicine", {
          position: "bottom-center",
        });
      }
    }
  }

  // 🔹 Notify when available
  async function notifyWhenAvailable(med) {
  const qty = prompt("Enter quantity required");
  if (!qty || Number(qty) <= 0) {
    toast.error("Invalid quantity");
    return;
  }

  const email = window.confirm("Notify via Email?");
  const sms = window.confirm("Notify via SMS?");
  const push = window.confirm("Notify via Push notification?");

  try {
    const selectedChannels = [];
    if (email) selectedChannels.push("email");
    if (sms) selectedChannels.push("sms");
    if (push) selectedChannels.push("push");

    await addDoc(collection(db, "subscriptions"), {
      userId: auth.currentUser.uid,
      medicineId: med.id,
      requiredQty: Number(qty),
      channels: selectedChannels,   // ✅ array, not object
      notifiedRestockIds: [],
      createdAt: new Date()
    });

    toast.success("Notification request saved");
  } catch (err) {
    console.error(err);
    toast.error("Failed to save notification request");
  }
}


  return (
    <div>
      <h4 style={{ marginTop: 30 }}>Available Medicines</h4>

      <div className="ticket-grid">
        {medicines.length === 0 && <p>No medicines found.</p>}

        {medicines.map((m) => (
          <div key={m.id} className="ticket-card">
            <div className="ticket-meta">
              <div className="ticket-title">{m.name}</div>
              <div>₹ {m.price}</div>
            </div>

            <div className="ticket-desc">
              Quantity Available: <strong>{m.quantity}</strong>
            </div>

            <div className="ticket-actions">
              <div style={{ marginRight: "auto" }} />

              {m.quantity > 0 ? (
                <button
                  className="btn btn-sm btn-success"
                  onClick={() => takeMedicine(m)}
                >
                  Take
                </button>
              ) : (
                <>
                  <span style={{ color: "#dc2626", fontSize: 13 }}>
                    Out of Stock
                  </span>
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => notifyWhenAvailable(m)}
                  >
                    Notify Me
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BuyerMedicines;
