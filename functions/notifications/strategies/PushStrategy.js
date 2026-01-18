class PushStrategy {
  async send(user, payload) {
    try {
      console.log("🔔 Push notification sent");

      return {
        success: true
      };
    } catch (err) {
      return {
        success: false,
        error: err.message
      };
    }
  }
}

export default PushStrategy;
