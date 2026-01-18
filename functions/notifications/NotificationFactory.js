// NotificationFactory.js
import EmailStrategy from "./strategies/EmailStrategy";
import SmsStrategy from "./strategies/SmsStrategy";
import PushStrategy from "./strategies/PushStrategy";

export default class NotificationFactory {
  static getStrategy(type) {
    switch (type) {
      case "email":
        return new EmailStrategy();
      case "sms":
        return new SmsStrategy();
      case "push":
        return new PushStrategy();
      default:
        throw new Error("Unsupported notification type");
    }
  }
}
