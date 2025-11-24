'use strict';

module.exports = {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/*{ strapi }*/) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }) {
    // 1. Create SUPER_ADMIN if needed (Strapi Admin Panel User)
    const adminEmail = process.env.SEED_ADMIN_EMAIL;
    const adminPassword = process.env.SEED_ADMIN_PASSWORD;

    if (adminEmail && adminPassword) {
      const adminService = strapi.admin.services.user;
      const superAdminRole = await strapi.admin.services.role.getSuperAdmin();

      const existingAdmin = await adminService.findOne({ email: adminEmail });

      if (!existingAdmin) {
        console.log(`Creating Admin User: ${adminEmail}`);
        const password = await strapi.admin.services.auth.hashPassword(adminPassword);

        await adminService.create({
          email: adminEmail,
          password: password,
          firstname: 'Super',
          lastname: 'Admin',
          roles: [superAdminRole.id],
          isActive: true,
        });
      }
    }

    // 2. Create Users-Permissions Roles
    const rolesToCreate = ['USER', 'BEEKEEPER', 'ASSOCIATION_ADMIN', 'SUPER_ADMIN'];
    const roleService = strapi.plugin('users-permissions').service('role');

    for (const roleName of rolesToCreate) {
      const existingRole = await strapi.db.query('plugin::users-permissions.role').findOne({
        where: { name: roleName }
      });

      if (!existingRole) {
        console.log(`Creating Role: ${roleName}`);
        await roleService.createRole({
          name: roleName,
          description: `Role for ${roleName}`,
          type: roleName.toLowerCase().replace('_', '-'),
        });
      }
    }

    // 3. Create initial GLOBAL SETTINGS
    try {
      // Check if the content type exists to avoid errors during first build if schemas aren't loaded yet
      // (Though bootstrap runs after schemas are loaded)
      const globalSettings = await strapi.entityService.findMany('api::global-setting.global-setting');
      if (!globalSettings) {
        console.log('Creating Global Settings');
        await strapi.entityService.create('api::global-setting.global-setting', {
          data: {
            portalName: 'ApiaryMind',
            defaultTheme: 'light',
            publishedAt: new Date(),
          }
        });
      }
    } catch (e) {
      console.warn('Could not check global settings (model might be missing yet):', e.message);
    }

    // 4. Set Permissions (Configuration Automation)
    console.log('Configuring Permissions...');

    // Helper to find role by name
    const findRole = async (name) => {
      return await strapi.db.query('plugin::users-permissions.role').findOne({ where: { name } });
    };

    const publicRole = await findRole('Public');
    const authenticatedRole = await findRole('Authenticated'); // Default auth role
    const superAdminUserRole = await findRole('SUPER_ADMIN'); // The 'users-permissions' role
    const beekeeperRole = await findRole('BEEKEEPER');
    const userRole = await findRole('USER');

    const enablePermission = async (roleId, permission) => {
      if (!roleId) return;
      const existing = await strapi.db.query('plugin::users-permissions.permission').findOne({
        where: {
          role: roleId,
          action: permission
        }
      });

      if (!existing) {
        console.log(`Enabling ${permission} for role ${roleId}`);
        await strapi.db.query('plugin::users-permissions.permission').create({
          data: {
            role: roleId,
            action: permission,
          }
        });
      }
    };

    // Public Permissions
    if (publicRole) {
      await enablePermission(publicRole.id, 'api::beta-candidate.beta-candidate.create');
    }

    // SUPER_ADMIN (Users-Permissions) Permissions
    if (superAdminUserRole) {
        await enablePermission(superAdminUserRole.id, 'api::beta-candidate.beta-candidate.find');
        await enablePermission(superAdminUserRole.id, 'api::beta-candidate.beta-candidate.findOne');
        await enablePermission(superAdminUserRole.id, 'api::beta-candidate.beta-candidate.update');
    }

    // Authenticated / BEEKEEPER / USER Permissions
    const authRoles = [authenticatedRole, beekeeperRole, userRole, superAdminUserRole].filter(r => r);

    const apiaryActions = ['find', 'findOne', 'create', 'update', 'delete'];
    const warehouseItemActions = ['find', 'findOne', 'create', 'update', 'delete'];
    const warehouseStockActions = ['find', 'findOne', 'create', 'update', 'delete'];

    for (const role of authRoles) {
      for (const action of apiaryActions) {
        await enablePermission(role.id, `api::apiary.apiary.${action}`);
      }
      for (const action of warehouseItemActions) {
        await enablePermission(role.id, `api::warehouse-item.warehouse-item.${action}`);
      }
      for (const action of warehouseStockActions) {
        await enablePermission(role.id, `api::warehouse-stock.warehouse-stock.${action}`);
      }
    }

    console.log('Bootstrap completed.');
  },
};
