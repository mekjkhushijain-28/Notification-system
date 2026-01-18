import React, { useEffect, useState } from "react";
import { auth, db } from "../components/firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc
} from "firebase/firestore";
import { toast } from "react-toastify";

function AdminDashboard() {
  const [medicines, setMedicines] = useState([]);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");

  // 🔹 Load medicines in real-time
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "medicines"), (snap) => {
      setMedicines(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => unsub();
  }, []);

  // 🔹 Add medicine
  const addMedicine = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "medicines"), {
        name,
        quantity: Number(quantity),
        price: Number(price),
        createdAt: new Date()
      });

      setName("");
      setQuantity("");
      setPrice("");

      toast.success("Medicine added");
    } catch (err) {
      toast.error("Failed to add medicine");
    }
  };

  // 🔹 Update field
  const updateField = async (id, field, value) => {
    try {
      await updateDoc(doc(db, "medicines", id), {
        [field]: Number(value),
      lastRestockId: `restock_${Date.now()}`
      });
      toast.success("Updated");
    } catch {
      toast.error("Update failed");
    }
  };

  // 🔹 Delete medicine
  const deleteMedicine = async (id) => {
    if (!window.confirm("Delete this medicine?")) return;
    await deleteDoc(doc(db, "medicines", id));
    toast.success("Deleted");
  };

  return (
    <div className="container mt-4">
      <h3>Admin Dashboard – Medicine Management</h3>

      {/* Add Medicine */}
      <form onSubmit={addMedicine} className="row g-2 mt-3">
        <div className="col-md-4">
          <input
            className="form-control"
            placeholder="Medicine Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="col-md-3">
          <input
            type="number"
            className="form-control"
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
        </div>

        <div className="col-md-3">
          <input
            type="number"
            className="form-control"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>

        <div className="col-md-2">
          <button className="btn btn-primary w-100">Add</button>
        </div>
      </form>

      {/* Medicine List */}
      <table className="table table-bordered mt-4">
        <thead>
          <tr>
            <th>Name</th>
            <th>Quantity</th>
            <th>Price (₹)</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {medicines.map((m) => (
            <tr key={m.id}>
              <td>{m.name}</td>

              <td>
                <input
                  type="number"
                  defaultValue={m.quantity}
                  onBlur={(e) => updateField(m.id, "quantity", e.target.value)}
                />
              </td>

              <td>
                <input
                  type="number"
                  defaultValue={m.price}
                  onBlur={(e) => updateField(m.id, "price", e.target.value)}
                />
              </td>

              <td>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => deleteMedicine(m.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        className="btn btn-secondary mt-3"
        onClick={() => {
          auth.signOut();
          window.location.href = "/login";
        }}
      >
        Logout
      </button>
    </div>
  );
}

export default AdminDashboard;
