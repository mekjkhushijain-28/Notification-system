import React, { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { db } from "../components/firebase";
import { createTicketForCurrentUser } from "../components/ticketService";

export default function GenerateTicket() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [description, setDescription] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "products"), (snap) => {
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedProduct) {
      toast.error("Please select a product");
      return;
    }

    try {
      await createTicketForCurrentUser({
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        description,
        status: "open",
      });

      toast.success("Support ticket created", { position: "top-center" });
      navigate("/customer/profile");
    } catch (err) {
      toast.error(err.message || "Failed to create ticket", {
        position: "bottom-center",
      });
    }
  };

  return (
    <div className="container mt-4">
      <h3>Choose Product</h3>

      <div className="ticket-grid">
        {products.map((p) => (
          <div
            key={p.id}
            className={`ticket-card ${selectedProduct?.id === p.id ? "active" : ""}`}
            onClick={() => setSelectedProduct(p)}
          >
            <div className="ticket-title">{p.name}</div>
            <div>₹ {p.price}</div>
            <div>Available: {p.stock}</div>
          </div>
        ))}
      </div>

      {selectedProduct && (
        <form onSubmit={handleSubmit} className="mt-4">
          <h5>Issue for: {selectedProduct.name}</h5>

          <textarea
            className="form-control mb-3"
            placeholder="Describe your issue"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <button className="btn btn-primary">
            Create Ticket
          </button>
        </form>
      )}
    </div>
  );
}
