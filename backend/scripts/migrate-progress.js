require('dotenv').config();
const {sequelize}=require('../src/config/db');
const {DataTypes}=require('sequelize');
const Progress=require('../src/models/Progress'); require('../src/models/Test');
async function main(){
 const qi=sequelize.getQueryInterface();
 await sequelize.transaction(async transaction=>{
  const table=Progress.getTableName();
  const columns=await qi.describeTable(table,{transaction});
  if(!columns.testResult) await qi.addColumn(table,'testResult',{type:DataTypes.JSONB,allowNull:true},{transaction});
  if(!columns.taskResults) await qi.addColumn(table,'taskResults',{type:DataTypes.JSONB,allowNull:false,defaultValue:{}},{transaction});
  // Existing published values remain unchanged; new courses default to drafts.
  await sequelize.query('ALTER TABLE "Courses" ALTER COLUMN "isPublished" SET DEFAULT false',{transaction});
  await sequelize.query('CREATE UNIQUE INDEX IF NOT EXISTS edu_tests_lesson_unique ON "Tests" ("lessonId")',{transaction});
 });
 console.log('Migration completed');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>sequelize.close());
