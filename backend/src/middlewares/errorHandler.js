module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  let status = err.status || (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message;
  if (err.name === 'SequelizeUniqueConstraintError') { status = 400; message = 'Запись с такими данными уже существует'; }
  else if (['SequelizeValidationError','SequelizeForeignKeyConstraintError'].includes(err.name)) { status = 400; message = 'Некорректные данные'; }
  if (status >= 500) { console.error(err.name); message = 'Внутренняя ошибка сервера'; }
  res.status(status).json({ message });
};
