const { ApplicationError } = require('@strapi/utils').errors;

module.exports = {
  async beforeCreate(event) {
    const { data } = event.params;
    if (data.status === 'NEW' && data.email) {
      const existing = await strapi.db.query('api::beta-candidate.beta-candidate').findOne({
        where: {
          email: data.email,
          status: 'NEW',
        },
      });

      if (existing) {
        throw new ApplicationError('Candidate with this email and status NEW already exists.');
      }
    }
  },
  async beforeUpdate(event) {
    const { data, where } = event.params;

    const nextEmail = data.email;

    // Check validation if email is being updated or if status is set to NEW
    if ((data.status === 'NEW') || (data.email)) {
       const current = await strapi.db.query('api::beta-candidate.beta-candidate').findOne({
         where,
       });

       if (!current) return; // Entity not found (shouldn't happen in beforeUpdate usually)

       const nextStatus = data.status || current.status;
       const emailToCheck = data.email || current.email;

       if (nextStatus === 'NEW') {
          const conflicting = await strapi.db.query('api::beta-candidate.beta-candidate').findOne({
            where: {
              email: emailToCheck,
              status: 'NEW',
              id: { $ne: current.id }
            },
          });

          if (conflicting) {
            throw new ApplicationError('Candidate with this email and status NEW already exists.');
          }
       }
    }
  }
};
