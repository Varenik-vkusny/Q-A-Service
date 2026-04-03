import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <div className="mb-8">
        <div className="w-24 h-24 rounded-3xl bg-slate-800 flex items-center justify-center mx-auto mb-6 text-4xl shadow-xl shadow-indigo-500/10 border border-slate-700/50">
          🔍
        </div>
        <h1 className="text-6xl font-black gradient-text mb-4">404</h1>
        <h2 className="text-2xl font-bold text-slate-200 mb-4">Упс! Страница не найдена</h2>
        <p className="text-slate-400 mb-8 leading-relaxed">
          Кажется, вы забрели не туда. Страница, которую вы ищете, не существует или была перемещена.
        </p>
      </div>
      
      <Link 
        to="/" 
        className="btn-primary inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-violet-700 hover:from-indigo-500 hover:to-violet-600 shadow-lg shadow-indigo-500/20"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Вернуться на главную
      </Link>
    </div>
  );
};

export default NotFound;
