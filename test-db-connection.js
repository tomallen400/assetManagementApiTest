const { sequelize } = require('./src/models');

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('Connection has been established successfully.');
    
    // Test creating a table
    await sequelize.query('CREATE TABLE IF NOT EXISTS connection_test (id SERIAL PRIMARY KEY, test_column VARCHAR(255))');
    console.log('Test table created successfully.');
    
    // Test inserting data
    await sequelize.query("INSERT INTO connection_test (test_column) VALUES ('test_value')");
    console.log('Test data inserted successfully.');
    
    // Test querying data
    const [results] = await sequelize.query('SELECT * FROM connection_test');
    console.log('Test query executed successfully:', results);
    
    // Clean up
    await sequelize.query('DROP TABLE connection_test');
    console.log('Test table dropped successfully.');
    
    return true;
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    return false;
  } finally {
    await sequelize.close();
  }
}

testConnection()
  .then(success => {
    console.log('Database connection test completed with result:', success);
    process.exit(success ? 0 : 1);
  })
  .catch(err => {
    console.error('Error during database connection test:', err);
    process.exit(1);
  });
