import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  serverTimestamp,
  getDoc
} from "firebase/firestore";

import { auth, db } from "./firebase";

/* =========================
   CREATE TICKET (CUSTOMER)
========================= */
export async function createTicketForCurrentUser({
  productId,
  productName,
  description
}) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");

  const userSnap = await getDoc(doc(db, "Users", user.uid));
  const userData = userSnap.exists() ? userSnap.data() : {};

  return await addDoc(collection(db, "tickets"), {
    productId,
    productName,
    description,
    status: "open",
    userId: user.uid,
    user: {
      firstName: userData.firstName || "",
      email: user.email
    },
    createdAt: serverTimestamp()
  });
}

/* =========================
   LISTEN USER TICKETS
========================= */
export function listenTicketsForUser(userId, callback) {
  const q = query(
    collection(db, "tickets"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...d.data()
    }));
    callback(items);
  });
}

/* =========================
   UPDATE TICKET
========================= */
export async function updateTicket(ticketId, updates) {
  if (!ticketId) throw new Error("Ticket ID missing");

  return await updateDoc(doc(db, "tickets", ticketId), {
    ...updates,
    updatedAt: serverTimestamp()
  });
}

/* =========================
   SUPPORT / ADMIN LISTENER
========================= */
export function listenAllTickets(callback) {
  const q = query(
    collection(db, "tickets"),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(q, (snap) => {
    callback(
      snap.docs.map((d) => ({
        id: d.id,
        ...d.data()
      }))
    );
  });
}

/* =========================
   CLOSE TICKET
========================= */
export async function closeTicket(ticketId, closedByName) {
  return await updateTicket(ticketId, {
    status: "closed",
    closedByName
  });
}

/* =========================
   ASSIGN HANDLER (SUPPORT)
========================= */
export async function assignTicket(ticketId, handlerName) {
  return await updateTicket(ticketId, {
    status: "in_progress",
    handlerName
  });
}
