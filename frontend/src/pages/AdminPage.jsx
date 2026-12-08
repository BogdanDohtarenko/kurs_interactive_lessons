import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { coursesService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ title: '', description: '' });
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadCourses = () => {
    coursesService.getMine().then(setCourses).catch(err => setError(err.response?.data?.message || 'Ошибка загрузки курсов'));
  };

  useEffect(() => { loadCourses(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (editing) await coursesService.update(editing, form); else await coursesService.create(form);
      setEditing(null);
      setForm({ title: '', description: '' });
      loadCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка создания курса');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить курс? Все уроки и тесты тоже удалятся.')) return;
    try {
      await coursesService.remove(id);
      loadCourses();
    } catch (err) {
      alert(err.response?.data?.message || 'Ошибка удаления');
    }
  };

  const update = async (id, data) => {
    try { await coursesService.update(id, data); loadCourses(); }
    catch (err) { setError(err.response?.data?.message || 'Ошибка обновления'); }
  };
  const edit = course => {
    setForm({title:course.title, description:course.description || ''}); setEditing(course.id);
  };
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">{user?.role === 'admin' ? 'Админ-панель' : 'Мои курсы'}</h1>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mb-8">
        <h2 className="text-lg font-semibold mb-4">{editing ? 'Редактировать курс' : 'Создать новый курс'}</h2>
        <form onSubmit={handleCreate} className="space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Название</label>
            <input
              type="text" required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Описание</label>
            <textarea
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <button
            type="submit" disabled={loading}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Сохранение...' : editing ? 'Сохранить курс' : 'Создать курс'}
          </button>
          {editing && <button type="button" className="ml-3 text-indigo-600" onClick={() => {setEditing(null);setForm({title:'',description:''});}}>Отмена</button>}
        </form>
      </div>

      <h2 className="text-lg font-semibold mb-4">Существующие курсы</h2>
      <div className="space-y-3">
        {courses.length === 0 ? (
          <p className="text-gray-500">Курсов пока нет.</p>
        ) : (
          courses.map((course) => (
            <div key={course.id} className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between bg-white p-4 rounded-xl border border-gray-200">
              <div>
                <h3 className="font-semibold text-gray-900">{course.title}</h3>
                <p className="text-sm text-gray-500">{course.description}</p>
                <p className="text-xs text-gray-400 mt-1">
                  Автор: {course.author?.username || '—'} | Опубликован: {course.isPublished ? 'да' : 'нет'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => edit(course)} className="px-3 py-1.5 text-sm bg-gray-100 rounded-lg">Редактировать</button>
                <button onClick={() => update(course.id,{isPublished:!course.isPublished})} className="px-3 py-1.5 text-sm bg-green-50 text-green-700 rounded-lg">{course.isPublished ? 'Снять с публикации' : 'Опубликовать'}</button>
                <Link
                  to={`/admin/course/${course.id}`}
                  className="px-3 py-1.5 text-sm bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100"
                >
                  Уроки
                </Link>
                {(user?.role === 'admin' || course.authorId === user?.id) && (
                  <button
                    onClick={() => handleDelete(course.id)}
                    className="px-3 py-1.5 text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100"
                  >
                    Удалить
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}