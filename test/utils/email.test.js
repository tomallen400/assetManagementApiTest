const { sendEmail, sendInvitationEmail } = require('../../src/utils/email');
const sgMail = require('@sendgrid/mail');
const logger = require('../../src/utils/logger');

// Mock @sendgrid/mail
jest.mock('@sendgrid/mail', () => ({
  setApiKey: jest.fn(),
  send: jest.fn(),
}));

// Mock logger
jest.mock('../../src/utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
}));

describe('Email Utility', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('sendEmail', () => {
    it('should send an email successfully', async () => {
      // Mock successful response
      sgMail.send.mockResolvedValue([{ statusCode: 202 }]);

      // Email options
      const emailOptions = {
        to: 'test@example.com',
        subject: 'Test Subject',
        text: 'Test Text',
        html: '<p>Test HTML</p>',
      };

      // Call the function
      const result = await sendEmail(emailOptions);

      // Assertions
      expect(sgMail.send).toHaveBeenCalledTimes(1);
      expect(sgMail.send).toHaveBeenCalledWith({
        to: emailOptions.to,
        from: expect.any(String),
        subject: emailOptions.subject,
        text: emailOptions.text,
        html: emailOptions.html,
      });
      expect(logger.info).toHaveBeenCalledWith('Email sent successfully', { to: emailOptions.to });
      expect(result).toEqual([{ statusCode: 202 }]);
    });

    it('should handle errors when sending an email', async () => {
      // Mock error response
      const error = new Error('SendGrid error');
      sgMail.send.mockRejectedValue(error);

      // Email options
      const emailOptions = {
        to: 'test@example.com',
        subject: 'Test Subject',
        text: 'Test Text',
        html: '<p>Test HTML</p>',
      };

      // Call the function and expect it to throw
      await expect(sendEmail(emailOptions)).rejects.toThrow('SendGrid error');

      // Assertions
      expect(sgMail.send).toHaveBeenCalledTimes(1);
      expect(logger.error).toHaveBeenCalledWith('Error sending email', { 
        error: 'SendGrid error', 
        to: emailOptions.to 
      });
    });
  });

  describe('sendInvitationEmail', () => {
    it('should send an invitation email successfully', async () => {
      // Mock successful response
      sgMail.send.mockResolvedValue([{ statusCode: 202 }]);

      // Invitation options
      const invitationOptions = {
        email: 'invited@example.com',
        token: 'test-token-123',
        clientName: 'Test Client',
      };

      // Set environment variables for testing
      const originalEnv = process.env;
      process.env.FRONTEND_URL = 'https://test.com';
      process.env.EMAIL_FROM = 'noreply@test.com';

      // Call the function
      await sendInvitationEmail(invitationOptions);

      // Restore environment
      process.env = originalEnv;

      // Assertions
      expect(sgMail.send).toHaveBeenCalledTimes(1);
      expect(sgMail.send).toHaveBeenCalledWith({
        to: invitationOptions.email,
        from: expect.any(String),
        subject: expect.stringContaining(invitationOptions.clientName),
        text: expect.stringContaining(invitationOptions.token),
        html: expect.stringContaining(invitationOptions.token),
      });
      expect(logger.info).toHaveBeenCalledWith('Email sent successfully', { to: invitationOptions.email });
    });

    it('should use default values when environment variables are not set', async () => {
      // Mock successful response
      sgMail.send.mockResolvedValue([{ statusCode: 202 }]);

      // Invitation options
      const invitationOptions = {
        email: 'invited@example.com',
        token: 'test-token-123',
        clientName: 'Test Client',
      };

      // Clear environment variables for testing
      const originalEnv = process.env;
      delete process.env.FRONTEND_URL;
      delete process.env.EMAIL_FROM;

      // Call the function
      await sendInvitationEmail(invitationOptions);

      // Restore environment
      process.env = originalEnv;

      // Assertions
      expect(sgMail.send).toHaveBeenCalledTimes(1);
      expect(sgMail.send.mock.calls[0][0].from).toBe('noreply@assetmanagement.com');
      expect(sgMail.send.mock.calls[0][0].text).toContain('http://localhost:3000/finalise-registration');
      expect(sgMail.send.mock.calls[0][0].html).toContain('http://localhost:3000/finalise-registration');
    });

    it('should handle errors when sending an invitation email', async () => {
      // Mock error response
      const error = new Error('SendGrid error');
      sgMail.send.mockRejectedValue(error);

      // Invitation options
      const invitationOptions = {
        email: 'invited@example.com',
        token: 'test-token-123',
        clientName: 'Test Client',
      };

      // Call the function and expect it to throw
      await expect(sendInvitationEmail(invitationOptions)).rejects.toThrow('SendGrid error');

      // Assertions
      expect(sgMail.send).toHaveBeenCalledTimes(1);
      expect(logger.error).toHaveBeenCalledWith('Error sending email', { 
        error: 'SendGrid error', 
        to: invitationOptions.email 
      });
    });
  });
});
