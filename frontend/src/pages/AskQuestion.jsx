import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createQuestion } from '../api/questions';

const AskQuestion = () => {
  const [form, setForm] = useState({ title: '', body: '', tags: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.title.trim().length < 5) {
      setError('Заголовок должен быть не менее 5 символов');
      return;
    }
    if (form.body.trim().length < 10) {
      setError('Описание должно быть не менее 10 символов');
      return;
    }
    setLoading(true);
    try {
      const q = await createQuestion(form);
      navigate(`/questions/${q._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка при создании вопроса');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold gradient-text mb-2">Задать вопрос</h1>
        <p className="text-slate-400">Опишите проблему подробно, чтобы получить точный ответ.</p>
      </div>

      <div className="card animate-fadeInUp">
        <form onSubmit={handleSubmit} className="space-y-6" id="ask-question-form">
          {error && (
            <div id="ask-error" className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-sm flex items-center gap-2">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              {error}
            </div>
          )}

          <div>
            <label htmlFor="q-title" className="block text-sm font-medium text-slate-300 mb-2">
              Заголовок <span className="text-rose-400">*</span>
            </label>
            <input
              id="q-title"
              type="text"
              name="title"
              placeholder="Например: Как настроить JWT авторизацию в Express?"
              value={form.title}
              onChange={handleChange}
              required
              maxLength={200}
              className="input-field"
            />
            <p className="mt-1 text-xs text-slate-600">{form.title.length}/200</p>
          </div>

          <div>
            <label htmlFor="q-body" className="block text-sm font-medium text-slate-300 mb-2">
              Подробное описание <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="q-body"
              name="body"
              rows={8}
              placeholder="Опишите вашу проблему, что вы уже пробовали, и что ожидали получить…"
              value={form.body}
              onChange={handleChange}
              required
              className="input-field resize-none leading-relaxed"
            />
          </div>

          <div>
            <label htmlFor="q-tags" className="block text-sm font-medium text-slate-300 mb-2">
              Теги <span className="text-slate-500 font-normal">(через запятую)</span>
            </label>
            <input
              id="q-tags"
              type="text"
              name="tags"
              placeholder="javascript, react, authentication"
              value={form.tags}
              onChange={handleChange}
              className="input-field"
            />

            {form.tags && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.tags.split(',').map((t) => t.trim()).filter(Boolean).map((tag) => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              id="submit-question-btn"
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center gap-2"
            >
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Публикуем…</>
              ) : (
                'Опубликовать вопрос'
              )}
            </button>
            <button
              type="button"
              id="cancel-question-btn"
              onClick={() => navigate(-1)}
              className="btn-secondary"
            >
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AskQuestion;
