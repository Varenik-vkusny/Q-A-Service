import { formatDistanceToNow } from '../utils/dateFormat';

const AnswerItem = ({ answer }) => {
  return (
    <div className="flex gap-4 p-5 bg-slate-800/40 rounded-2xl border border-slate-700/50 animate-fadeInUp">
      <div className="flex flex-col items-center gap-1 flex-shrink-0">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-400 to-pink-500 overflow-hidden flex items-center justify-center text-sm font-bold text-white shadow-sm border border-slate-700/50">
          {answer.author?.avatar ? (
            <img 
              src={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${answer.author.avatar}`} 
              className="w-full h-full object-cover" 
              alt="" 
            />
          ) : (
            answer.author?.name?.[0]?.toUpperCase()
          )}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-medium text-slate-200">{answer.author?.name}</span>
          <span className={answer.author?.role === 'expert' ? 'badge-expert' : 'badge-client'}>
            {answer.author?.role === 'expert' ? 'Эксперт' : 'Клиент'}
          </span>
          <span className="text-xs text-slate-500 ml-auto">{formatDistanceToNow(answer.createdAt)}</span>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{answer.body}</p>
      </div>
    </div>
  );
};

export default AnswerItem;
