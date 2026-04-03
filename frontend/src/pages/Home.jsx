import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getQuestions } from '../api/questions';
import QuestionCard from '../components/QuestionCard';
import { useAuth } from '../hooks/useAuth';

const Home = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getQuestions(search ? { search } : {});
        setQuestions(data);
      } catch {
        setError('Не удалось загрузить вопросы. Попробуйте позже.');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, [search]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold gradient-text mb-2">
          База знаний
        </h1>
        <p className="text-slate-400 text-lg">
          Задавайте вопросы, получайте ответы от экспертов и делитесь знаниями.
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="search-input"
              type="text"
              placeholder="Поиск вопросов…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="input-field pl-9"
            />
          </div>
          <button type="submit" id="search-btn" className="btn-secondary px-5">
            Найти
          </button>
          {search && (
            <button
              type="button"
              id="clear-search-btn"
              onClick={() => { setSearch(''); setSearchInput(''); }}
              className="btn-secondary px-3 text-slate-400"
            >
              ✕
            </button>
          )}
        </form>

        {isAuthenticated && (
          <Link id="ask-question-btn" to="/ask" className="btn-primary flex items-center gap-2 whitespace-nowrap">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4.5v15m7.5-7.5h-15" /></svg>
            Задать вопрос
          </Link>
        )}
      </div>

      {/* Results info */}
      {search && (
        <div className="mb-4 text-sm text-slate-400">
          Результаты поиска по{' '}
          <span className="text-indigo-400 font-medium">"{search}"</span>
          {' — '}
          <span className="text-slate-300 font-medium">{questions.length}</span> вопросов
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card animate-pulse">
              <div className="flex gap-4">
                <div className="w-12 h-16 bg-slate-800 rounded-xl" />
                <div className="flex-1 space-y-3">
                  <div className="h-4 bg-slate-800 rounded w-3/4" />
                  <div className="h-3 bg-slate-800 rounded w-full" />
                  <div className="h-3 bg-slate-800 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="card text-center py-12">
          <p className="text-rose-400">{error}</p>
          <button onClick={() => setSearch('')} className="btn-secondary mt-4">
            Попробовать снова
          </button>
        </div>
      ) : questions.length === 0 ? (
        <div className="card text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
            </svg>
          </div>
          <h3 className="text-slate-300 font-semibold text-lg mb-2">
            {search ? 'Ничего не найдено' : 'Вопросов пока нет'}
          </h3>
          <p className="text-slate-500 text-sm mb-6">
            {search
              ? 'Попробуйте изменить поисковый запрос'
              : 'Будьте первым, кто задаст вопрос!'}
          </p>
          {isAuthenticated && (
            <Link to="/ask" className="btn-primary inline-flex">
              Задать первый вопрос
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => (
            <QuestionCard key={q._id} question={q} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
