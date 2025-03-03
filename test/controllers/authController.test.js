const request = require('supertest');
const app = require('../../app');
const { User, Client, Role } = require('../../src/models');
const sequelize = require('../../src/config/db');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

describe('Auth Controller - Register', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    // Don't close the connection here as it's needed for other test suites
  });

  beforeEach(async () => {
    await User.destroy({ where: {} });
    await Client.destroy({ where: {} });
    await Role.destroy({ where: {} });
  });

  it('should register a new user with a new client and admin role', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'password123',
      clientName: 'Test Client',
    };

    const res = await request(app)
      .post('/api/auth/register')
      .send(userData);

    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(userData.email);
    expect(res.body.client.name).toBe(userData.clientName);

    // Verify user was created
    const user = await User.findOne({ where: { email: userData.email } });
    expect(user).toBeDefined();

    // Verify client was created
    const client = await Client.findOne({ where: { name: userData.clientName } });
    expect(client).toBeDefined();

    // Verify role was created with admin permissions
    const role = await Role.findOne({
      where: {
        userId: user.id,
        clientId: client.id,
      },
    });
    expect(role).toBeDefined();
    expect(role.name).toBe('Admin');
    expect(role.catalogue).toBe('Edit');
    expect(role.userAdministration).toBe('Edit');
    expect(role.billing).toBe('Edit');
    expect(role.delivery).toBe('Edit');
  });

  it('should return 400 if client name already exists', async () => {
    // Create a client first
    await Client.create({ name: 'Existing Client' });

    const userData = {
      email: 'test@example.com',
      password: 'password123',
      clientName: 'Existing Client',
    };

    const res = await request(app)
      .post('/api/auth/register')
      .send(userData);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Client name already in use');
  });

  it('should return 400 if email already exists', async () => {
    // Create a user first
    await User.create({
      email: 'existing@example.com',
      password: 'password123',
    });

    const userData = {
      email: 'existing@example.com',
      password: 'password123',
      clientName: 'Test Client',
    };

    const res = await request(app)
      .post('/api/auth/register')
      .send(userData);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Email already in use');
  });
});

describe('Auth Controller - Invite User', () => {
  let token;
  let client;
  let adminUser;

  beforeAll(async () => {
    await sequelize.sync({ force: true });

    // Create a test client
    client = await Client.create({
      name: 'Test Client',
    });

    // Create an admin user
    adminUser = await User.create({
      email: 'admin@example.com',
      password: 'password123',
    });

    // Create an admin role
    await Role.create({
      name: 'Admin',
      userId: adminUser.id,
      clientId: client.id,
      catalogue: 'Edit',
      userAdministration: 'Edit',
      billing: 'Edit',
      delivery: 'Edit',
    });

    // Generate a token for the admin user
    const { generateToken } = require('../../src/middleware/auth');
    token = generateToken(adminUser.id);
  });

  beforeEach(async () => {
    // Clean up users and roles before each test
    await User.destroy({ where: { id: { [sequelize.Sequelize.Op.ne]: adminUser.id } } });
    await Role.destroy({ where: { userId: { [sequelize.Sequelize.Op.ne]: adminUser.id } } });
  });

  it('should invite a new user with specified roleId', async () => {
    // Create a role first
    const role = await Role.create({
      name: 'Editor',
      clientId: client.id,
      catalogue: 'Edit',
      userAdministration: 'None',
      billing: 'None',
      delivery: 'None',
    });

    const inviteData = {
      email: 'invited@example.com',
      clientId: client.id,
      roleId: role.id,
    };

    const res = await request(app)
      .post('/api/auth/invite')
      .set('Authorization', `Bearer ${token}`)
      .send(inviteData);

    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe('User invited successfully');
    expect(res.body.user.email).toBe(inviteData.email);
    
    // Verify user was created
    const user = await User.findOne({ where: { email: inviteData.email } });
    expect(user).toBeDefined();
    expect(user.invitationToken).toBeDefined();
    expect(user.invitationTokenExpires).toBeDefined();
    expect(user.password).toBeNull();

    // Verify role was associated with the user
    const updatedRole = await Role.findByPk(role.id);
    expect(updatedRole.userId).toBe(user.id);
  });

  it('should return 403 if user does not have userAdministration Edit permission', async () => {
    // Create a user with no userAdministration permission
    const regularUser = await User.create({
      email: 'regular@example.com',
      password: 'password123',
    });

    // Create a role with no userAdministration permission
    await Role.create({
      name: 'Regular',
      userId: regularUser.id,
      clientId: client.id,
      catalogue: 'Edit',
      userAdministration: 'None',
      billing: 'None',
      delivery: 'None',
    });

    // Generate a token for the regular user
    const { generateToken } = require('../../src/middleware/auth');
    const regularToken = generateToken(regularUser.id);

    // Create a role first
    const role = await Role.create({
      name: 'Editor',
      clientId: client.id,
      catalogue: 'Edit',
      userAdministration: 'None',
      billing: 'None',
      delivery: 'None',
    });

    const inviteData = {
      email: 'invited2@example.com',
      clientId: client.id,
      roleId: role.id,
    };

    const res = await request(app)
      .post('/api/auth/invite')
      .set('Authorization', `Bearer ${regularToken}`)
      .send(inviteData);

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toBe('You do not have permission to invite users');
  });
});

describe('Auth Controller - Create Role', () => {
  let token;
  let client;
  let adminUser;
  let regularUser;

  beforeAll(async () => {
    await sequelize.sync({ force: true });

    // Create a test client
    client = await Client.create({
      name: 'Test Client',
    });

    // Create an admin user
    adminUser = await User.create({
      email: 'admin@example.com',
      password: 'password123',
    });

    // Create a regular user
    regularUser = await User.create({
      email: 'regular@example.com',
      password: 'password123',
    });

    // Create an admin role
    await Role.create({
      name: 'Admin',
      userId: adminUser.id,
      clientId: client.id,
      catalogue: 'Edit',
      userAdministration: 'Edit',
      billing: 'Edit',
      delivery: 'Edit',
    });

    // Generate a token for the admin user
    const { generateToken } = require('../../src/middleware/auth');
    token = generateToken(adminUser.id);
  });

  beforeEach(async () => {
    // Clean up roles for the regular user before each test
    await Role.destroy({ where: { userId: regularUser.id } });
  });

  it('should create a new role for a user', async () => {
    const roleData = {
      name: 'Editor',
      userId: regularUser.id,
      clientId: client.id,
      catalogue: 'Edit',
      userAdministration: 'None',
      billing: 'View',
      delivery: 'None',
    };

    const res = await request(app)
      .post('/api/auth/roles')
      .set('Authorization', `Bearer ${token}`)
      .send(roleData);

    expect(res.statusCode).toBe(201);
    expect(res.body.name).toBe(roleData.name);
    expect(res.body.userId).toBe(regularUser.id);
    expect(res.body.clientId).toBe(client.id);
    expect(res.body.catalogue).toBe('Edit');
    expect(res.body.userAdministration).toBe('None');
    expect(res.body.billing).toBe('View');
    expect(res.body.delivery).toBe('None');

    // Verify role was created
    const role = await Role.findOne({
      where: {
        userId: regularUser.id,
        clientId: client.id,
        name: 'Editor',
      },
    });
    expect(role).toBeDefined();
  });

  it('should return 403 if user does not have userAdministration Edit permission', async () => {
    // Create a role with no userAdministration permission for the regular user
    await Role.create({
      name: 'Regular',
      userId: regularUser.id,
      clientId: client.id,
      catalogue: 'Edit',
      userAdministration: 'None',
      billing: 'None',
      delivery: 'None',
    });

    // Generate a token for the regular user
    const { generateToken } = require('../../src/middleware/auth');
    const regularToken = generateToken(regularUser.id);

    const roleData = {
      name: 'Viewer',
      userId: adminUser.id,
      clientId: client.id,
      catalogue: 'View',
      userAdministration: 'None',
      billing: 'None',
      delivery: 'None',
    };

    const res = await request(app)
      .post('/api/auth/roles')
      .set('Authorization', `Bearer ${regularToken}`)
      .send(roleData);

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toBe('You do not have permission to create roles');
  });
});

describe('Auth Controller - Finalize Registration', () => {
  let client;
  let invitedUser;
  let invitationToken;

  beforeAll(async () => {
    await sequelize.sync({ force: true });

    // Create a test client
    client = await Client.create({
      name: 'Test Client',
    });
  });

  beforeEach(async () => {
    // Clean up users and roles before each test
    await User.destroy({ where: {} });
    await Role.destroy({ where: {} });

    // Create a user with an invitation token
    invitationToken = jwt.sign({ email: 'invited@example.com' }, JWT_SECRET, { expiresIn: '24h' });
    invitedUser = await User.create({
      email: 'invited@example.com',
      invitationToken,
      invitationTokenExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    // Create a role for the user
    await Role.create({
      name: 'Editor',
      userId: invitedUser.id,
      clientId: client.id,
      catalogue: 'Edit',
      userAdministration: 'None',
      billing: 'None',
      delivery: 'None',
    });
  });

  it('should finalize user registration with valid token', async () => {
    const finalizeData = {
      token: invitationToken,
      password: 'newpassword123',
    };

    const res = await request(app)
      .post('/api/auth/finalize-registration')
      .send(finalizeData);

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(invitedUser.email);
    expect(res.body.roles).toBeDefined();

    // Verify user was updated
    const updatedUser = await User.findByPk(invitedUser.id);
    expect(updatedUser.invitationToken).toBeNull();
    expect(updatedUser.invitationTokenExpires).toBeNull();
    expect(updatedUser.password).toBeDefined();

    // Verify password was set correctly
    const isMatch = await updatedUser.comparePassword(finalizeData.password);
    expect(isMatch).toBe(true);
  });

  it('should return 400 for invalid token', async () => {
    const finalizeData = {
      token: 'invalid-token',
      password: 'newpassword123',
    };

    const res = await request(app)
      .post('/api/auth/finalize-registration')
      .send(finalizeData);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Invalid or expired token');
  });

  it('should return 400 for expired token', async () => {
    // Update user with expired token
    await invitedUser.update({
      invitationTokenExpires: new Date(Date.now() - 1000),
    });

    const finalizeData = {
      token: invitationToken,
      password: 'newpassword123',
    };

    const res = await request(app)
      .post('/api/auth/finalize-registration')
      .send(finalizeData);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Invalid or expired token');
  });
});
