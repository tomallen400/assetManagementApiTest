// Test setup file for configuring the test environment
require('dotenv').config();

// Override environment variables for testing
process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'asset_management_test';

// This file will be required by Jest before running tests
