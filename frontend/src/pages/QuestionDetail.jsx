import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getQuestion, addAnswer, deleteQuestion, updateQuestion } from '../api/questions';
import { useAuth } from '../hooks/useAuth';
import AnswerItem from '../components/AnswerItem';
import { formatDistanceToNow } from '../utils/dateFormat';

const QuestionDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answerBody, setAnswerBody] = useState('');
  const [answerLoading, setAnswerLoading] = useState(false);
  const [answerError, setAnswerError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editTags, setEditTags] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchQuestion = async () => {
      try {
        const data = await getQuestion(id);
        if (!cancelled) {
          setQuestion(data);
          setEditTitle(data.title);
          setEditBody(data.body);
          setEditTags(data.tags?.join(', ') || '');
        }
      } catch {
        if (!cancelled) setQuestion(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchQuestion();
    return () => { cancelled = true; };
  }, [id]);

  const handleAnswer = async (e) => {
    e.preventDefault();
    if (!answerBody.trim()) return;
    setAnswerError('');
    setAnswerLoading(true);
    try {
      const updated = await addAnswer(id, { body: answerBody });
      setQuestion(updated);
      setAnswerBody('');
    } catch (err) {
      setAnswerError(err.response?.data?.message || 'Ошибка при отправке ответа');
    } finally {
      setAnswerLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);
    try {
      const updated = await updateQuestion(id, {
        title: editTitle,
        body: editBody,
        tags: editTags,
      });
      setQuestion(updated);
      setIsEditing(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Ошибка при обновлении');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Удалить этот вопрос?')) return;
    setDeleting(true);
    try {
      await deleteQuestion(id);
      navigate('/');
    } catch {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="card animate-pulse space-y-4">
          <div className="h-6 bg-slate-800 rounded w-3/4" />
          <div className="h-4 bg-slate-800 rounded w-full" />
          <div className="h-4 bg-slate-800 rounded w-2/3" />
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="card text-center py-16">
          <h2 className="text-xl font-semibold text-slate-300 mb-2">Вопрос не найден</h2>
          <button onClick={() => navigate('/')} className="btn-secondary mt-4">← На главную</button>
        </div>
      </div>
    );
  }

  const isOwner = user && question.author?._id === user._id;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6 animate-fadeInUp">
      {/* Question */}
      <div className="card">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h1 className="text-2xl font-bold text-slate-100 leading-snug">{question.title}</h1>
          {isOwner && (
            <div className="flex gap-2">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="btn-secondary text-sm py-1.5 px-3"
              >
                {isEditing ? 'Отмена' : 'Редактировать'}
              </button>
              <button
                id="delete-question-btn"
                onClick={handleDelete}
                disabled={deleting}
                className="btn-danger flex-shrink-0 text-sm py-1.5 px-3"
              >
                {deleting ? '…' : 'Удалить'}
              </button>
            </div>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleUpdate} className="space-y-4 mb-6">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="input-field"
              placeholder="Заголовок вопроса"
              required
            />
            <textarea
              value={editBody}
              onChange={(e) => setEditBody(e.target.value)}
              className="input-field min-h-[150px]"
              placeholder="Суть вопроса..."
              required
            />
            <input
              type="text"
              value={editTags}
              onChange={(e) => setEditTags(e.target.value)}
              className="input-field"
              placeholder="Теги (через запятую)"
            />
            <button
              type="submit"
              disabled={updateLoading}
              className="btn-primary w-full"
            >
              {updateLoading ? 'Сохранение...' : 'Обновить вопрос'}
            </button>
          </form>
        ) : (
          <p className="text-slate-300 leading-relaxed whitespace-pre-wrap mb-5">{question.body}</p>
        )}

        {question.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {question.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}
          </div>
        )}

        <div className="flex items-center gap-2 pt-4 border-t border-slate-800 text-sm text-slate-500">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 overflow-hidden flex items-center justify-center text-xs font-bold text-white shadow-sm border border-slate-700/50">
            {question.author?.avatar ? (
              <img 
                src={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${question.author.avatar}`} 
                className="w-full h-full object-cover" 
                alt="" 
              />
            ) : (
              question.author?.name?.[0]?.toUpperCase()
            )}
          </div>
          <span>
            <span className="text-slate-300">{question.author?.name}</span>
            {' · '}
            {formatDistanceToNow(question.createdAt)}
          </span>
        </div>
      </div>

      {/* Answers section */}
      <div>
        <h2 className="text-lg font-semibold text-slate-200 mb-4">
          {question.answers?.length > 0
            ? `${question.answers.length} ${question.answers.length === 1 ? 'ответ' : 'ответов'}`
            : 'Ответов пока нет'}
        </h2>

        <div className="space-y-3">
          {question.answers?.map((a, i) => (
            <AnswerItem key={a._id || i} answer={a} />
          ))}
        </div>
      </div>

      {/* Answer form */}
      {isAuthenticated ? (
        <div className="card" id="answer-form-section">
          <h3 className="text-base font-semibold text-slate-200 mb-4">Ваш ответ</h3>
          <form onSubmit={handleAnswer} className="space-y-4" id="answer-form">
            {answerError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-sm">
                {answerError}
              </div>
            )}
            <textarea
              id="answer-textarea"
              rows={5}
              placeholder="Поделитесь вашими знаниями или опытом…"
              value={answerBody}
              onChange={(e) => setAnswerBody(e.target.value)}
              required
              className="input-field resize-none"
            />
            <button
              id="submit-answer-btn"
              type="submit"
              disabled={answerLoading || !answerBody.trim()}
              className="btn-primary flex items-center gap-2"
            >
              {answerLoading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Отправка…</>
              ) : 'Отправить ответ'}
            </button>
          </form>
        </div>
      ) : (
        <div className="card text-center py-8">
          <p className="text-slate-400 mb-4">Чтобы ответить, необходимо войти в аккаунт</p>
          <button onClick={() => navigate('/login')} className="btn-primary">Войти</button>
        </div>
      )}
    </div>
  );
};

export default QuestionDetail;
