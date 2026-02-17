'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('works', 'composer', {
      type: Sequelize.STRING,
      allowNull: true,
      validate: {
        len: [1, 255]
      }
    });

    await queryInterface.addColumn('works', 'originalReleaseDate', {
      type: Sequelize.DATE,
      allowNull: true
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('works', 'composer');
    await queryInterface.removeColumn('works', 'originalReleaseDate');
  }
};
