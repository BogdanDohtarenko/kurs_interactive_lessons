const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const text = (value, label, max = 255) => {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) fail(400, `${label}: требуется текст до ${max} символов`);
  return value.trim();
};
const integer = (value, label, min, max) => {
  if (!Number.isInteger(value) || value < min || value > max) fail(400, `${label}: целое число от ${min} до ${max}`);
  return value;
};
const boolean = (value, label) => { if (typeof value !== 'boolean') fail(400, `${label}: требуется логическое значение`); return value; };
const uuid = value => { if (typeof value !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) fail(400, 'Некорректный идентификатор'); return value; };
const url = value => { if (value === '' || value === null) return null; if (typeof value !== 'string') fail(400, 'Требуется строка URL'); try { const u = new URL(value); if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password || value.length > 255) throw Error(); return u.href; } catch { fail(400, 'Требуется корректная HTTP(S) ссылка'); } };
const videoUrl = value => {
  const normalized=url(value); if(!normalized) return null;
  const u=new URL(normalized);
  if(u.protocol!=='https:' || !['www.youtube.com','youtube.com','www.youtube-nocookie.com','player.vimeo.com'].includes(u.hostname) || !(u.pathname.startsWith('/embed/') || (u.hostname==='player.vimeo.com' && u.pathname.startsWith('/video/')))) fail(400,'Используйте HTTPS embed-ссылку YouTube или Vimeo');
  return normalized;
};
const questions = value => {
  if (!Array.isArray(value) || !value.length || value.length > 100) fail(400, 'Тест должен содержать от 1 до 100 вопросов');
  return value.map(q => {
    if (!q || !Array.isArray(q.options) || q.options.length < 2 || q.options.length > 10) fail(400, 'Требуется от 2 до 10 вариантов ответа');
    return { question: text(q.question, 'Вопрос', 2000), options: q.options.map(o => text(o, 'Вариант', 1000)), correctAnswer: integer(q.correctAnswer, 'Правильный ответ', 0, q.options.length - 1) };
  });
};
const grade = (test, answers) => {
  const qs = questions(test.questions);
  if (!Array.isArray(answers) || answers.length !== qs.length) fail(400, 'Ответьте на все вопросы');
  let correctCount = 0;
  qs.forEach((q, i) => { if (integer(answers[i], 'Ответ', 0, q.options.length - 1) === q.correctAnswer) correctCount++; });
  const score = Math.round(correctCount * 100 / qs.length);
  return { score, passed: score >= test.passingScore, correctCount, total: qs.length };
};
const publicTest = test => ({ ...test, questions: test.questions.map(({question, options}) => ({question, options})) });
module.exports = { fail, text, integer, boolean, uuid, url, videoUrl, questions, grade, publicTest };
