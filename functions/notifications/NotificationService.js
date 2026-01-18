import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../components/firebase";
import NotificationFactory from "./NotificationFactory";

class NotificationService {
  static async notify(user, channels, payload) {
    const results = [];

    for (const [type, enabled] of Object.entries(channels)) {
      if (!enabled) continue;

      const strategy = NotificationFactory.getStrategy(type);
      if (!strategy) continue;

      const result = await strategy.send(user, payload);

      // 🔥 LOG DELIVERY STATUS
      await addDoc(collection(db, "notification_logs"), {
        userId: user.uid,
        medicineId: payload.medicineId,
        channel: type,
        status: result.success ? "SUCCESS" : "FAILED",
        errorMessage: result.error || null,
        providerResponse: result.providerResponse || null,
        sentAt: serverTimestamp()
      });

      results.push({ channel: type, ...result });
    }

    return results;
  }
}

export default NotificationService;
