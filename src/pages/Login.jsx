import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import background from '../assets/vitevuebg.jpeg';
import logo from '../assets/vitevuue.webp';
import GoogleLoginButton from '../components/GoogleLoginButton';

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!email || !password) {
      setError('Email and password are required.');
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post('http://127.0.0.1:8000/api/auth/login/', {
        email,
        password,
      });

      const data = res.data;

      localStorage.setItem('token', data.access);
      localStorage.setItem('refresh', data.refresh);
      localStorage.setItem('username', data.username);
      localStorage.setItem('email', data.email);

      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.non_field_errors?.[0] ||
        err.response?.data?.detail ||
        'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-gray-900 text-white flex items-center justify-center px-4"
      style={{
        backgroundImage: `url(${background})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <header className="flex justify-between items-center px-12 py-6 bg-gradient-to-b from-black/80 to-transparent w-full fixed top-0 z-10">
        <div
          className="flex items-center space-x-4 mb-8"
          onClick={() => navigate('/')}
        >
          <img
            src={logo}
            alt="ViteVue Logo"
            className="h-10 w-10 rounded-full shadow-lg border-2 border-red-600"
          />
          <span className="text-4xl font-black tracking-tight text-red-600">
            ViteVue
          </span>
        </div>
      </header>

      <div className="bg-zinc-800 p-8 rounded-lg w-full max-w-md shadow-lg mt-24">
        <h1 className="text-3xl font-bold mb-6 text-center text-red-500">
          Sign In
        </h1>

        {error && (
          <p className="text-red-400 text-sm mb-4 text-center">{error}</p>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-2 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              className="w-full px-4 py-2 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none pr-12"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle Password Visibility"
              tabIndex={-1}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-white font-bold"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div>
          <p className="text-center mb-2 text-gray-400">Or</p>
          <GoogleLoginButton />
        </div>

        <div className="text-sm text-gray-400 mt-4 text-center">
          <button
            onClick={() => navigate('/forgot-password')}
            className="text-blue-400 hover:underline"
          >
            Forgot password?
          </button>
        </div>

        <div className="text-sm text-gray-400 mt-2 text-center">
          Don’t have an account?{' '}
          <button
            onClick={() => navigate('/register')}
            className="text-blue-400 hover:underline"
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
