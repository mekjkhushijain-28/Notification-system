class SmsStrategy {
  async send(user, payload) {
    try {
      console.log(`📱 SMS sent to ${user.phone}`);

      return {
        success: true,
        providerResponse: "SMS sent"
      };
    } catch (err) {
      return {
        success: false,
        error: err.message
      };
    }
  }
}

export default SmsStrategy;
