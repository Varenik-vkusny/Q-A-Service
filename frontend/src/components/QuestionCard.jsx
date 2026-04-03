import { Link } from 'react-router-dom';
import { formatDistanceToNow } from '../utils/dateFormat';

const QuestionCard = ({ question }) => {
  const answerCount = question.answers?.length || 0;

  return (
    <Link
      to={`/questions/${question._id}`}
      className="block card hover:border-indigo-500/40 hover:glow transition-all duration-200 group animate-fadeInUp"
    >
      <div className="flex gap-4">
        {/* Stats */}
        <div className="hidden sm:flex flex-col items-center gap-2 min-w-[52px]">
          <div className={`flex flex-col items-center px-3 py-2 rounded-xl ${
            answerCount > 0 ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-slate-800'
          }`}>
            <span className={`text-lg font-bold ${answerCount > 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
              {answerCount}
            </span>
            <span className={`text-xs ${answerCount > 0 ? 'text-emerald-500' : 'text-slate-600'}`}>
              отв.
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-2 leading-snug mb-2">
            {question.title}
          </h3>
          <p className="text-sm text-slate-400 line-clamp-2 mb-3">{question.body}</p>

          <div className="flex flex-wrap items-center gap-2">
            {question.tags?.slice(0, 4).map((tag) => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>

          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-800">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 overflow-hidden flex items-center justify-center text-xs font-bold text-white flex-shrink-0 shadow-sm border border-slate-700/50">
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
            <span className="text-xs text-slate-400 truncate">
              <span className="text-slate-300">{question.author?.name}</span>
              {' · '}
              {formatDistanceToNow(question.createdAt)}
            </span>
            <div className="ml-auto sm:hidden flex items-center gap-1">
              <span className={`text-sm font-semibold ${answerCount > 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
                {answerCount}
              </span>
              <span className="text-xs text-slate-600">отв.</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default QuestionCard;
