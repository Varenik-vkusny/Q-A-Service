import { useState, useEffect } from 'react';
import { getExperts } from '../api/consultations';
import ChatWindow from '../components/ChatWindow';
import { useAuth } from '../hooks/useAuth';

const Experts = () => {
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExpert, setSelectedExpert] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    getExperts()
      .then(setExperts)
      .catch(() => setExperts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold gradient-text mb-2">Эксперты</h1>
        <p className="text-slate-400">
          Выберите эксперта для получения персональной консультации в режиме реального времени.
        </p>
      </div>

      <div className={`grid gap-6 ${selectedExpert ? 'lg:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
        {/* Expert list */}
        <div className={`space-y-4 ${selectedExpert ? '' : 'sm:col-span-2 lg:col-span-3'} ${selectedExpert ? 'lg:col-span-1' : ''}`}>
          {loading ? (
            [1, 2, 3].map((i) => (
              <div key={i} className="card animate-pulse">
                <div className="flex gap-4 items-center">
                  <div className="w-14 h-14 rounded-full bg-slate-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-800 rounded w-1/2" />
                    <div className="h-3 bg-slate-800 rounded w-3/4" />
                  </div>
                </div>
              </div>
            ))
          ) : experts.length === 0 ? (
            <div className="card text-center py-16 sm:col-span-2 lg:col-span-3">
              <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
              </div>
              <h3 className="text-slate-300 font-semibold mb-2">Экспертов пока нет</h3>
              <p className="text-slate-500 text-sm">Зарегистрируйтесь как эксперт, чтобы принимать консультации</p>
            </div>
          ) : (
            experts.map((expert) => (
              <button
                key={expert._id}
                id={`expert-${expert._id}`}
                onClick={() => setSelectedExpert(selectedExpert?._id === expert._id ? null : expert)}
                className={`w-full card text-left transition-all duration-200 group ${
                  selectedExpert?._id === expert._id
                    ? 'border-indigo-500/60 bg-indigo-500/5 glow'
                    : 'hover:border-slate-700 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex gap-4 items-center">
                  <div className="relative flex-shrink-0">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-400 to-pink-500 overflow-hidden flex items-center justify-center text-xl font-bold text-white shadow-lg border border-slate-700/50">
                      {expert.avatar ? (
                        <img 
                          src={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${expert.avatar}`} 
                          className="w-full h-full object-cover" 
                          alt="" 
                        />
                      ) : (
                        expert.name?.[0]?.toUpperCase()
                      )}
                    </div>
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-900" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-slate-100 truncate">{expert.name}</h3>
                      <span className="badge-expert flex-shrink-0">Эксперт</span>
                    </div>
                    {expert.expertise && (
                      <p className="text-sm text-indigo-400 truncate mb-1">{expert.expertise}</p>
                    )}
                    {expert.bio && (
                      <p className="text-xs text-slate-500 line-clamp-2">{expert.bio}</p>
                    )}
                  </div>

                  <div className="flex-shrink-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                      selectedExpert?._id === expert._id
                        ? 'bg-indigo-500 text-white'
                        : 'bg-slate-800 text-slate-500 group-hover:text-slate-300'
                    }`}>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Chat window */}
        {selectedExpert && (
          <div className="lg:col-span-1">
            <ChatWindow
              expert={selectedExpert}
              currentUser={user}
              onClose={() => setSelectedExpert(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Experts;
