require('dotenv').config();
const {sequelize}=require('../src/config/db');
const User=require('../src/models/User'), Course=require('../src/models/Course'), Lesson=require('../src/models/Lesson'), Test=require('../src/models/Test'), Task=require('../src/models/Task');
require('../src/models/Progress');
const catalog=[
 ['Основы JavaScript','Переменные, условия и циклы',[
 ['Переменные и типы данных','let объявляет изменяемую переменную, const — неизменяемую привязку. String хранит текст.','Как объявить изменяемую переменную?',['const','let','return'],1,'Объявите имя, возраст и статус студента.'],
 ['Условные конструкции','if выполняет блок, если условие истинно. else задаёт альтернативу.','Что задаёт альтернативную ветвь?',['else','for','const'],0,'Проверьте, является ли число положительным.'],
 ['Циклы','for повторяет действия заданное число раз. while проверяет условие перед каждой итерацией.','Какой оператор задаёт цикл?',['if','return','for'],2,'Найдите сумму целых чисел от 1 до 10.']]],
 ['HTML и CSS','Структура и оформление веб-страниц',[
 ['Структура HTML','HTML описывает структуру страницы с помощью элементов.','Какой элемент создаёт заголовок первого уровня?',['h1','p','div'],0,'Создайте страницу с заголовком и абзацем.'],
 ['Стили CSS','CSS задаёт внешний вид элементов: цвет, размер, отступы.','Какое свойство задаёт цвет текста?',['margin','color','display'],1,'Задайте цвет и размер заголовка.'],
 ['Flexbox','Flexbox размещает элементы вдоль основной оси.','Как включить Flexbox?',['display: block','display: grid','display: flex'],2,'Разместите три карточки в ряд.']]],
 ['Основы SQL','Запросы к реляционной базе данных',[
 ['SELECT','SELECT получает данные из таблицы. WHERE фильтрует строки.','Какая команда читает строки?',['SELECT','DELETE','DROP'],0,'Выберите имена пользователей из таблицы.'],
 ['Фильтрация','WHERE задаёт условие отбора. ORDER BY сортирует результат.','Что сортирует строки?',['WHERE','ORDER BY','INSERT'],1,'Отберите студентов и отсортируйте по имени.'],
 ['JOIN','JOIN объединяет строки связанных таблиц.','Что объединяет таблицы?',['GROUP BY','LIMIT','JOIN'],2,'Соедините курсы и уроки по идентификатору курса.']]]];
async function main(){
 if(process.env.ALLOW_DEMO_SEED!=='true') throw Error('Требуется ALLOW_DEMO_SEED=true в отдельной демонстрационной БД');
 const password=process.env.DEMO_PASSWORD;
 if(!password || password.length<10 || Buffer.byteLength(password)>72) throw Error('Задайте DEMO_PASSWORD (10–72 байта)');
 await sequelize.sync({alter:process.env.DB_SYNC_ALTER==='true'});
 await sequelize.transaction(async transaction=>{
  const accounts=[['demo_teacher','teacher'],['demo_student','student'],['demo_student2','student'],['demo_teacher2','teacher']];
  const users={};
  for(const [username,role] of accounts){const email=`${username}@example.test`;const [u,created]=await User.findOrCreate({where:{email},defaults:{username,password,role},transaction});if(!created){if(u.role!==role || !(await u.comparePassword(password))) throw Error(`Существующая учетная запись ${username} не совпадает с демонстрационной`);}users[username]=u;}
  const appUrl = new URL(process.env.DEMO_APP_URL || 'http://localhost:5173');
  if (!['http:','https:'].includes(appUrl.protocol)) throw Error('DEMO_APP_URL должен быть HTTP(S)');
  for(const [title,description,entries] of catalog){
   const [c]=await Course.findOrCreate({where:{title,authorId:users.demo_teacher.id},defaults:{description,isPublished:true},transaction});
   for(const [i,[name,content,question,options,correctAnswer,task]] of entries.entries()){
    const [l]=await Lesson.findOrCreate({where:{courseId:c.id,title:name},defaults:{content,order:i+1},transaction});
    const qs=i===0&&title==='Основы JavaScript'?[{question,options,correctAnswer},{question:'Какой тип хранит текст?',options:['Number','Boolean','String'],correctAnswer:2},{question:'Оператор строгого сравнения?',options:['===','=','!='],correctAnswer:0}]:[{question,options,correctAnswer}];
    await Test.findOrCreate({where:{lessonId:l.id},defaults:{title:`Тест: ${name}`,questions:qs,passingScore:70},transaction});
    await Task.findOrCreate({where:{lessonId:l.id,description:task},defaults:{maxScore:10,allowSelfCheck:true,expectedResultUrl:i===0&&title==='Основы JavaScript'?new URL('/demo/js-variables.svg',appUrl).href:null},transaction});
   }
  }
  await Course.findOrCreate({where:{title:'Черновик: алгоритмы',authorId:users.demo_teacher.id},defaults:{description:'Курс не опубликован',isPublished:false},transaction});
 });
 console.log('Демонстрационные курсы и учетные записи подготовлены. Первый эталон включен; видео и дополнительные эталоны добавьте в редакторе.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>sequelize.close());
