class EmailStrategy {
  async send(user, payload) {
    try {
      // 🔁 replace with SendGrid / Nodemailer
      console.log(`📧 Email sent to ${user.email}`);

      return {
        success: true,
        providerResponse: "Email sent successfully"
      };
    } catch (err) {
      return {
        success: false,
        error: err.message
      };
    }
  }
}

export default EmailStrategy;
