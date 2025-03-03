'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('roles', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      clientId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'clients',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      catalogue: {
        type: Sequelize.ENUM('Edit', 'View', 'None'),
        defaultValue: 'None',
      },
      userAdministration: {
        type: Sequelize.ENUM('Edit', 'View', 'None'),
        defaultValue: 'None',
      },
      billing: {
        type: Sequelize.ENUM('Edit', 'View', 'None'),
        defaultValue: 'None',
      },
      delivery: {
        type: Sequelize.ENUM('Edit', 'View', 'None'),
        defaultValue: 'None',
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('roles');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_roles_catalogue";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_roles_userAdministration";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_roles_billing";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_roles_delivery";');
  }
};
