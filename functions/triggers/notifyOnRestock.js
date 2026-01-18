import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "../components/firebase";
import NotificationService from "../notifications/NotificationService";

export const notifyOnRestock = async (medicineId, stockQty) => {
  const subsSnap = await getDocs(collection(db, "subscriptions"));

  for (const subDoc of subsSnap.docs) {
    const sub = subDoc.data();

    if (sub.medicineId !== medicineId) continue;
    if (sub.notifiedRestockIds?.includes(medicineId)) continue;

    const user = {
      uid: sub.userId,
      email: sub.email,
      phone: sub.phone
    };

    const results = await NotificationService.notify(user, sub.channels, {
      medicineId,
      availableQty: stockQty
    });

    // ✅ AT LEAST ONE SUCCESS?
    const sent = results.some(r => r.success);

    if (sent) {
      await updateDoc(doc(db, "subscriptions", subDoc.id), {
        notifiedRestockIds: [...(sub.notifiedRestockIds || []), medicineId]
      });
    }
  }
};
