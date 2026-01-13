import nodemailer from 'nodemailer';

/**
 * Real Email Service using Nodemailer
 * 
 * Requires the following environment variables in apps/api/.env:
 * - SMTP_HOST (e.g., smtp.gmail.com)
 * - SMTP_PORT (e.g., 587)
 * - SMTP_USER (your email)
 * - SMTP_PASS (your app-specific password)
 */
export const emailService = {
  sendFraudAlert: async (userEmail: string, transactionDetails: any) => {
    try {
      // 1. Check if config exists
      const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env

      if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
        console.warn('⚠️  SMTP credentials missing in .env. Falling back to console log.')
        logToConsole(userEmail, transactionDetails)
        return false
      }

      // 2. Create Transporter
      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT) || 587,
        secure: false, // true for 465, false for other ports
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASS,
        },
        tls: {
          rejectUnauthorized: false
        }
      })

      // 3. Email Content
      const mailOptions = {
        from: `"Visnova Security" <${SMTP_USER}>`,
        to: userEmail,
        subject: '🚨 Fraud Alert: Suspicious Activity Detected',
        html: `
          <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #ef4444; padding: 20px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px;">Fraud Alert</h1>
            </div>
            <div style="padding: 24px;">
              <p style="font-size: 16px;">Dear User,</p>
              <p style="font-size: 16px;">We detected a transaction that matches known fraud patterns on your account. Please review the details below immediately.</p>
              
              <div style="background-color: #fca5a5; padding: 16px; border-radius: 6px; margin: 24px 0;">
                <h3 style="margin-top: 0; color: #991b1b;">Thinking of ignoring this? Don't.</h3>
                <ul style="list-style: none; padding: 0; margin: 0;">
                  <li style="padding: 8px 0; border-bottom: 1px solid #fee2e2;"><strong>💰 Amount:</strong> ₹${transactionDetails.amount}</li>
                  <li style="padding: 8px 0; border-bottom: 1px solid #fee2e2;"><strong>🏪 Merchant:</strong> ${transactionDetails.merchant}</li>
                  <li style="padding: 8px 0; border-bottom: 1px solid #fee2e2;"><strong>🏷️ Category:</strong> ${transactionDetails.category}</li>
                  <li style="padding: 8px 0;"><strong>⏰ Time:</strong> ${new Date().toLocaleString()}</li>
                </ul>
              </div>

               ${transactionDetails.reasons && transactionDetails.reasons.length > 0 ? `
              <div style="margin-bottom: 20px;">
                <strong>🛑 Why we flagged this:</strong>
                <ul>
                  ${transactionDetails.reasons.map((r: string) => `<li>${r}</li>`).join('')}
                </ul>
              </div>` : ''}

              <p style="font-size: 14px; color: #666;">If you did not authorize this transaction, please contact our support team immediately or <a href="#" style="color: #ef4444; font-weight: bold;">freeze your card</a> via the dashboard.</p>
            </div>
            <div style="background-color: #f9fafb; padding: 16px; text-align: center; font-size: 12px; color: #9ca3af;">
              &copy; ${new Date().getFullYear()} Visnova Security Systems. All rights reserved.
            </div>
          </div>
        `
      }

      // 4. Send Email
      const info = await transporter.sendMail(mailOptions)
      console.log('✅ Fraud Alert Email sent: %s', info.messageId)
      return true

    } catch (error) {
      console.error('❌ Failed to send email:', error)
      logToConsole(userEmail, transactionDetails) // Fallback
      return false
    }
  }
}

// Fallback Logger
function logToConsole(email: string, details: any) {
    console.log('\n--- 📧 VISNOVA EMAIL ALERT (SIMULATION) 📧 ---')
    console.log(`To: ${email}`)
    console.log(`Subject: 🚨 Fraud Alert`)
    console.log(`Details: ₹${details.amount} at ${details.merchant}`)
    if (details.reasons) console.log(`Reasons: ${details.reasons.join(', ')}`)
    console.log('--------------------------------------------------\n')
}
