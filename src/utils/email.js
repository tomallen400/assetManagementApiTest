const sgMail = require('@sendgrid/mail');
const logger = require('./logger');

// Set SendGrid API key from environment variable
sgMail.setApiKey(process.env.SENDGRID_API_KEY || 'your-sendgrid-api-key');

/**
 * Send an email using SendGrid
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.text - Plain text content
 * @param {string} options.html - HTML content
 * @returns {Promise} - SendGrid response
 */
exports.sendEmail = async (options) => {
  try {
    const msg = {
      to: options.to,
      from: process.env.EMAIL_FROM || 'noreply@assetmanagement.com',
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    const response = await sgMail.send(msg);
    logger.info('Email sent successfully', { to: options.to });
    return response;
  } catch (error) {
    logger.error('Error sending email', { error: error.message, to: options.to });
    throw error;
  }
};

/**
 * Send an invitation email
 * @param {Object} options - Invitation options
 * @param {string} options.email - Recipient email
 * @param {string} options.token - Invitation token
 * @param {string} options.clientName - Client name
 * @returns {Promise} - SendGrid response
 */
exports.sendInvitationEmail = async (options) => {
  const inviteUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/finalize-registration?token=${options.token}`;
  
  const subject = `Invitation to join ${options.clientName}`;
  const text = `You have been invited to join ${options.clientName} on Asset Management. Please click the following link to complete your registration: ${inviteUrl}`;
  const html = `
    <h1>Welcome to Asset Management</h1>
    <p>You have been invited to join <strong>${options.clientName}</strong>.</p>
    <p>Please click the button below to complete your registration:</p>
    <a href="${inviteUrl}" style="display: inline-block; background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Complete Registration</a>
    <p>If the button doesn't work, you can copy and paste the following link into your browser:</p>
    <p>${inviteUrl}</p>
    <p>This invitation link will expire in 24 hours.</p>
  `;

  return exports.sendEmail({
    to: options.email,
    subject,
    text,
    html,
  });
};
