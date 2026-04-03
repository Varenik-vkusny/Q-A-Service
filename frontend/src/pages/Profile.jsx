import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { updateProfile } from '../api/auth';

const Profile = () => {
  const { user, login } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [expertise, setExpertise] = useState(user?.expertise || '');
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(user?.avatar || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('bio', bio);
      formData.append('expertise', expertise);
      if (avatar) {
        formData.append('avatar', avatar);
      }

      const updatedUser = await updateProfile(formData);
      
      // Update local storage and context
      const token = localStorage.getItem('token');
      login(token, updatedUser);
      
      setMessage('Профиль успешно обновлен!');
    } catch (err) {
      setError(err.response?.data?.message || 'Не удалось обновить профиль');
    } finally {
      setLoading(false);
    }
  };

  const getAvatarUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('blob:')) return path;
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    return `${baseUrl}${path}`;
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 mb-2">Настройки профиля</h1>
          <p className="text-slate-400">Управляйте вашим аккаунтом и личной информацией</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 animate-fadeInUp">
        {/* Avatar Section */}
        <div className="card p-6 flex flex-col sm:flex-row items-center gap-6">
          <div className="relative group">
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-800 border-2 border-slate-700 group-hover:border-indigo-500 transition-colors shadow-lg">
              {preview ? (
                <img 
                  src={getAvatarUrl(preview)} 
                  alt={name} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-slate-500">
                  {name?.[0]?.toUpperCase()}
                </div>
              )}
            </div>
            <label className="absolute -bottom-2 -right-2 p-2 bg-indigo-600 rounded-lg cursor-pointer hover:bg-indigo-500 transition-colors shadow-lg border border-slate-900">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
            </label>
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h3 className="font-semibold text-slate-200 mb-1">Фото профиля</h3>
            <p className="text-sm text-slate-500 mb-4">Рекомендуется квадратное изображение, JPG или PNG до 5MB</p>
            {avatar && (
              <span className="text-xs bg-indigo-500/10 text-indigo-400 px-2 py-1 rounded">Выбран файл: {avatar.name}</span>
            )}
          </div>
        </div>

        {/* Info Section */}
        <div className="card p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="label">Ваше имя</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
                placeholder="Имя Фамилия"
                required
              />
            </div>

            <div>
              <label className="label">О себе (Bio)</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="input-field min-h-[100px] py-3"
                placeholder="Расскажите немного о себе..."
              />
            </div>

            {user?.role === 'expert' && (
              <div>
                <label className="label">Специализация (Expertise)</label>
                <input
                  type="text"
                  value={expertise}
                  onChange={(e) => setExpertise(e.target.value)}
                  className="input-field"
                  placeholder="Напр.: React, Node.js, Дизайн"
                />
              </div>
            )}
          </div>

          {message && (
            <div className="p-4 rounded-lg bg-emerald-500/10 text-emerald-400 text-sm font-medium border border-emerald-500/20">
              {message}
            </div>
          )}

          {error && (
            <div className="p-4 rounded-lg bg-rose-500/10 text-rose-400 text-sm font-medium border border-rose-500/20">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3 text-base shadow-lg shadow-indigo-500/20"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-current" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Сохранение...
              </span>
            ) : (
              'Сохранить изменения'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;
