import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "bramesh1011@gmail.com",
    pass: "kqdm hdyb xqwt nfml",
  },
});

export async function sendOtpEmail(email: string, otp: string) {
  const from = "bramesh1011@gmail.com";
  const expiresInMinutes = 5;
  const plainText = `Your LifeVault AI verification code is ${otp} (valid for ${expiresInMinutes} minutes).`;

  const html = `
  <!doctype html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
  </head>
  <body style="margin:0; padding:0; font-family: Inter, Arial, sans-serif; background:#0b1220; color:#0f1724;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:linear-gradient(180deg,#071024 0%, #0b1220 100%); padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="max-width:600px; background:linear-gradient(180deg,#061128, #071225); border-radius:12px; padding:28px; box-shadow:0 10px 30px rgba(2,6,23,0.6);">
            <tr>
              <td style="text-align:center; padding-bottom:8px;">
                <div style="display:inline-block; width:64px; height:64px; line-height:64px; border-radius:12px; background:linear-gradient(135deg,#06b6d4,#0ea5e9); color:#031124; font-weight:800; font-size:20px;">LV</div>
              </td>
            </tr>
            <tr>
              <td style="text-align:center; padding:8px 20px 18px 20px;">
                <h1 style="margin:0; color:#ffffff; font-size:20px;">Your LifeVault AI verification code</h1>
                <p style="margin:8px 0 0 0; color:#94a3b8; font-size:14px;">Enter the code below to complete sign in. The code expires in ${expiresInMinutes} minutes.</p>
              </td>
            </tr>

            <tr>
              <td style="padding:18px 20px; text-align:center;">
                <div style="display:inline-block; padding:18px 28px; border-radius:12px; background:linear-gradient(90deg,#022031, #04304a);">
                  <p style="margin:0; color:#94a3b8; font-size:13px;">Your code</p>
                  <div style="margin-top:8px; font-size:36px; letter-spacing:4px; font-weight:800; color:#06b6d4;">${otp}</div>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:12px 20px 6px 20px; text-align:center; color:#9aa7b9; font-size:12px;">
                <p style="margin:0;">If you didn't request this code, you can ignore this email.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:6px 20px 0 20px; text-align:center; color:#6b7280; font-size:11px;">
                <p style="margin:0;">© ${new Date().getFullYear()} LifeVault AI</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;

  try {
    const mailOptions = {
      from,
      to: email,
      subject: "Your LifeVault AI verification code",
      text: plainText,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("OTP email sent:", info.messageId || info.response || info);
    return info;
  } catch (err) {
    console.error("Error sending OTP email:", err);
    throw err;
  }
}
