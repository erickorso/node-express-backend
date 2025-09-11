'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 1. Eliminar la columna 'isPublic' si existe
    const tableInfo = await queryInterface.describeTable('Notes');
    if (tableInfo.isPublic) {
      await queryInterface.removeColumn('Notes', 'isPublic');
    }

    // 2. Agregar la nueva columna 'status' con tipo ENUM
    await queryInterface.addColumn('Notes', 'status', {
      type: Sequelize.ENUM('private', 'pending', 'public'),
      allowNull: false,
      defaultValue: 'private',
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Revertir los cambios en caso de un rollback
    await queryInterface.removeColumn('Notes', 'status');
    await queryInterface.addColumn('Notes', 'isPublic', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });
  }
};
