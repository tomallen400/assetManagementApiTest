module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Modify originalReleaseDate column to use DATE instead of DATEONLY
    await queryInterface.changeColumn('works', 'originalReleaseDate', {
      type: Sequelize.DATE,
      allowNull: true,
      validate: {
        isDate: true,
        isNotFuture(value) {
          if (value && new Date(value) > new Date()) {
            throw new Error('Original release date cannot be in the future');
          }
        },
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Revert originalReleaseDate column back to DATEONLY
    await queryInterface.changeColumn('works', 'originalReleaseDate', {
      type: Sequelize.DATEONLY,
      allowNull: true,
      validate: {
        isDate: true,
        isNotFuture(value) {
          if (value && new Date(value) > new Date()) {
            throw new Error('Original release date cannot be in the future');
          }
        },
      },
    });
  },
};