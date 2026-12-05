import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LilyMark } from '../../components/common/Logo';
import { Spinner } from '../../components/common/Spinner';

export default function AdminLoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!loading && user) return <Navigate to="/admin/dashboard" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return setError('Enter your username and password.');
    setBusy(true);
    setError('');
    try {
      await login(username.trim(), password);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from && from.startsWith('/admin') ? from : '/admin/dashboard', { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-pear via-vanilla to-cloud/70 p-4">
      <form onSubmit={submit} className="card w-full max-w-sm p-7" noValidate>
        <div className="flex flex-col items-center text-center">
          <LilyMark className="h-14 w-14" />
          <h1 className="mt-3 text-3xl">Admin login</h1>
          <p className="mt-1 text-sm text-ink-soft">Lily Heaven shop dashboard</p>
        </div>

        {error && <p role="alert" className="mt-5 rounded-xl bg-[#fdf1ef] px-3 py-2 text-sm text-[#8a3f37]">{error}</p>}

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="username" className="label">Username</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
              <input id="username" autoComplete="username" className="field pl-9" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
          </div>
          <div>
            <label htmlFor="password" className="label">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
              <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" className="field px-9" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-ink-soft hover:bg-pear">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <button type="submit" className="btn-primary mt-6 w-full py-3" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Log in</button>
      </form>
    </div>
  );
}
