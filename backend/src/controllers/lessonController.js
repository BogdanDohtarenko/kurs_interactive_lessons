const Lesson = require('../models/Lesson');
const { courseById, lessonById } = require('../services/access');
const { text, integer, videoUrl } = require('../services/validation');
const fields = (b,create=false) => {
  const d={};
  if(create || b.title!==undefined) d.title=text(b.title,'Название');
  if(b.content!==undefined) d.content=b.content===''?'':text(b.content,'Материал',100000);
  if(b.order!==undefined) d.order=integer(b.order,'Порядок',1,10000);
  if(b.videoUrl!==undefined) d.videoUrl=videoUrl(b.videoUrl);
  return d;
};
const getLessonsByCourse=async(req,res)=>{const c=await courseById(req.params.courseId,req.user);res.json(await Lesson.findAll({where:{courseId:c.id},order:[['order','ASC'],['createdAt','ASC']]}));};
const getLessonById=async(req,res)=>res.json(await lessonById(req.params.id,req.user));
const createLesson=async(req,res)=>{const c=await courseById(req.body.courseId,req.user,true);res.status(201).json(await Lesson.create({...fields(req.body,true),courseId:c.id}));};
const updateLesson=async(req,res)=>res.json(await (await lessonById(req.params.id,req.user,true)).update(fields(req.body)));
const deleteLesson=async(req,res)=>{await (await lessonById(req.params.id,req.user,true)).destroy();res.json({message:'Урок удален'});};
module.exports={getLessonsByCourse,getLessonById,createLesson,updateLesson,deleteLesson};
