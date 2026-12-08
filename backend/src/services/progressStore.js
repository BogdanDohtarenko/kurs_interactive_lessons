const Progress = require('../models/Progress');
const { sequelize } = require('../config/db');
// Serialize updates to the same user's lesson; independent test/task writes cannot overwrite each other.
const save = async (userId,lessonId,mutate) => sequelize.transaction(async transaction => {
  const [record] = await Progress.findOrCreate({where:{userId,lessonId},transaction});
  await record.reload({transaction,lock:transaction.LOCK.UPDATE});
  await record.update(mutate(record),{transaction});
  return record;
});
module.exports={save};
