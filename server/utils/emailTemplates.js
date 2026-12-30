/*
export function generateForgotPasswordEmailTemplate (resetPasswordUrl){
    return `
     <div style = "font-family:Arial,sans-serif; max-width:600px; margin:0 auto; padding:20px;border: 1px>

     <!--Header -->
     <div style = "text-align:center; margin-bottom:20px;">
     <h2 style = "color: #3b82f6; margin:0;">FYP SYSTEM - 🔐Password Reset Request</h2>
     <p style ="font-size:14px";color: #6b72280; margin:5px 0 0 0;">Secure access to your learnig </p>
     </div>

     <!--Body-->
     <p style = "font-size: 16px; color: #374151;">Dear User,</p>
     <p style = "font-size:16px color: #374151;">We received a request to reset your password. please click the button below to set up a  new</p>


     <!--Button -->
     <div style = "text-align:center";margin:30px 0;">
     <a href = "${resetPasswordUrl}"
     style = "display: inline-block; font-size:16px; font-weight:bold; color: #ffffff; text-decorate:"
     Reset Password
     </a>
     </div>

     <p style = "font-size:15px; color: #374151;">
     If you did not request this. you can safely ignore this email. This line will expire in <b> 1
     </p>

     <p style = "font-size:15px; color: #374151;">
     If the button above deosnot work, copy and pasete the following link into your browser;
     </p>

     <!--Link-->
     <p style = "font-size:14px, color: #3b82f6; word-wrap:break-word;">
     ${resetPasswordUrl}
     </p>


     <!--Footer -->
     <footer style = "margin-top:30px,text-align:center;font-size:14px;color: #6b7280;">
     <p>Thank you , <br><strong>Booking team</strong></p>
     <p style="font-size: 12px; color: #9ca3af;"> This is an automated message. please do not reply to </p>
     </footer>
     </div>

    `

}
    */

export function generateForgotPasswordEmailTemplate(resetPasswordUrl) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb;">

      <!-- Header -->
      <div style="text-align: center; margin-bottom: 20px;">
        <h2 style="color: #3b82f6; margin: 0;">FYP SYSTEM - Password Reset Request</h2>
    
      </div>

      <!-- Body -->
      <p style="font-size: 16px; color: #374151;">Dear User,</p>
      <p style="font-size: 16px; color: #374151;">
        We received a request to reset your password. Please click the button below to set up a new one.
      </p>

      <!-- Button -->
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetPasswordUrl}" 
           style="display: inline-block; padding: 10px 20px; font-size: 16px; font-weight: bold; color: #ffffff; background-color: #3b82f6; text-decoration: none; border-radius: 5px;">
           Reset Password
        </a>
      </div>

      <p style="font-size: 15px; color: #374151;">
        If you did not request this, you can safely ignore this email. This link will expire in <b>15 minutes</b>.
      </p>

      <p style="font-size: 15px; color: #374151;">
        If the button above does not work, copy and paste the following link into your browser:
      </p>

      <!-- Link -->
      <p style="font-size: 14px; color: #3b82f6; word-wrap: break-word;">
        ${resetPasswordUrl}
      </p>

      <!-- Footer -->
      <footer style="margin-top: 30px; text-align: center; font-size: 14px; color: #6b7280;">
        <p>Thank you,<br><strong>Booking Team</strong></p>
        <p style="font-size: 12px; color: #9ca3af;">
          This is an automated message. Please do not reply.
        </p>
      </footer>

    </div>
  `;
}

/*
  Request Accepted Email
*/

export function generateRequestAcceptedTemplate(supervisorName) {
  return `
    <div style="font-family: Arial; padding:20px; background:#fff; border:1px solid #ddd; border-radius:8px;">
      <h2 style="color:#10b981;">✅ Supervisor Request Accepted</h2>
      <p>Your supervisor request has been accepted by <strong>${supervisorName}</strong>.</p>
      <p>You can now start working on your project and upload files.</p>
    </div>
  `;
}

/*
  Request Rejected Email
*/

export function generateRequestRejectedTemplate(supervisorName) {
  return `
    <div style="font-family: Arial; padding:20px; background:#fff; border:1px solid #ddd; border-radius:8px;">
      <h2 style="color:#ef4444;">❌ Supervisor Request Rejected</h2>
      <p>Your supervisor request has been rejected by <strong>${supervisorName}</strong>.</p>
      <p>You can try requesting another supervisor.</p>
    </div>
  `;
}