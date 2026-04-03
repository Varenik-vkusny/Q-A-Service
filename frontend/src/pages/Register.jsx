import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { register as registerApi } from '../api/auth';

const ROLES = [
  { value: 'client', label: 'Клиент', desc: 'Задаю вопросы и ищу консультации' },
  { value: 'expert', label: 'Эксперт', desc: 'Даю ответы и провожу консультации' },
];

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'client', bio: '', expertise: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Пароль должен быть не менее 6 символов');
      return;
    }
    setLoading(true);
    try {
      const { token, user } = await registerApi(form);
      login(token, user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка регистрации. Попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-violet-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-indigo-600/8 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-lg relative">
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 items-center justify-center shadow-xl shadow-indigo-500/25 mb-4">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-100">Создать аккаунт</h1>
          <p className="text-slate-400 mt-1">Присоединяйтесь к ConsultHub</p>
        </div>

        <div className="card glow animate-fadeInUp">
          <form onSubmit={handleSubmit} className="space-y-5" id="register-form">
            {error && (
              <div id="register-error" className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-sm flex items-center gap-2">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {error}
              </div>
            )}

            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-slate-300 mb-2">Имя</label>
              <input id="reg-name" type="text" name="name" placeholder="Иван Иванов" value={form.name} onChange={handleChange} required className="input-field" />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-slate-300 mb-2">Email</label>
              <input id="reg-email" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required className="input-field" />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-slate-300 mb-2">Пароль</label>
              <input id="reg-password" type="password" name="password" placeholder="Минимум 6 символов" value={form.password} onChange={handleChange} required className="input-field" />
            </div>

            {/* Role selector */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Роль</label>
              <div className="grid grid-cols-2 gap-3">
                {ROLES.map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    id={`role-${role.value}`}
                    onClick={() => setForm((prev) => ({ ...prev, role: role.value }))}
                    className={`p-4 rounded-xl border text-left transition-all duration-200 ${
                      form.role === role.value
                        ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300'
                        : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="font-medium text-sm">{role.label}</div>
                    <div className="text-xs mt-0.5 opacity-70">{role.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {form.role === 'expert' && (
              <>
                <div>
                  <label htmlFor="reg-expertise" className="block text-sm font-medium text-slate-300 mb-2">Область экспертизы</label>
                  <input id="reg-expertise" type="text" name="expertise" placeholder="Например: Право, Медицина, IT" value={form.expertise} onChange={handleChange} className="input-field" />
                </div>
                <div>
                  <label htmlFor="reg-bio" className="block text-sm font-medium text-slate-300 mb-2">О себе</label>
                  <textarea id="reg-bio" name="bio" rows={3} placeholder="Расскажите о своём опыте…" value={form.bio} onChange={handleChange} className="input-field resize-none" />
                </div>
              </>
            )}

            <button id="register-submit-btn" type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Создаём аккаунт…</>
              ) : (
                'Зарегистрироваться'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Уже есть аккаунт?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
              Войти
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
