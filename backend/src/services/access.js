const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const { fail, uuid } = require('./validation');
const canManage = (user, course) => !!user && (user.role === 'admin' || (user.role === 'teacher' && user.id === course.authorId));
const check = (user, course, write = false) => {
  if (!course) fail(404, 'Курс не найден');
  if (write && !canManage(user, course)) fail(403, 'Нет прав для изменения курса');
  if (!write && !course.isPublished && !canManage(user, course)) fail(404, 'Курс не найден');
  return course;
};
const courseById = async (id, user, write) => check(user, await Course.findByPk(uuid(id)), write);
const lessonById = async (id, user, write) => {
  const lesson = await Lesson.findByPk(uuid(id));
  if (!lesson) fail(404, 'Урок не найден');
  await courseById(lesson.courseId, user, write);
  return lesson;
};
module.exports = { canManage, check, courseById, lessonById };
