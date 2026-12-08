const Course = require('../models/Course');
const User = require('../models/User');
const { courseById } = require('../services/access');
const { text, boolean } = require('../services/validation');
const include = [{model:User,as:'author',attributes:['id','username']}];
const fields = (body, create=false) => {
  const data = {};
  if (create || body.title !== undefined) data.title = text(body.title,'Название');
  if (body.description !== undefined) data.description = body.description === '' ? '' : text(body.description,'Описание',20000);
  if (body.isPublished !== undefined) data.isPublished = boolean(body.isPublished,'Публикация');
  return data;
};
const getCourses = async (req,res) => res.json(await Course.findAll({where:{isPublished:true},include,order:[['createdAt','ASC']]}));
const getMine = async (req,res) => res.json(await Course.findAll({where:req.user.role==='admin'?{}:{authorId:req.user.id},include,order:[['createdAt','ASC']]}));
const getCourseById = async (req,res) => { const c=await courseById(req.params.id,req.user); res.json(await Course.findByPk(c.id,{include})); };
const createCourse = async (req,res) => res.status(201).json(await Course.create({isPublished:false,...fields(req.body,true),authorId:req.user.id}));
const updateCourse = async (req,res) => res.json(await (await courseById(req.params.id,req.user,true)).update(fields(req.body)));
const deleteCourse = async (req,res) => { await (await courseById(req.params.id,req.user,true)).destroy(); res.json({message:'Курс успешно удален'}); };
module.exports = {getCourses,getMine,getCourseById,createCourse,updateCourse,deleteCourse};
