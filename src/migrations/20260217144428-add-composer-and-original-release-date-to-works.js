module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add composer column
    await queryInterface.addColumn('works', 'composer', {
      type: Sequelize.STRING,
      allowNull: true,
      validate: {
        len: [1, 255],
        notEmpty: true,
      },
    });

    // Add originalReleaseDate column
    await queryInterface.addColumn('works', 'originalReleaseDate', {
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

  down: async (queryInterface) => {
    // Remove originalReleaseDate column
    await queryInterface.removeColumn('works', 'originalReleaseDate');

    // Remove composer column
    await queryInterface.removeColumn('works', 'composer');
  },
};