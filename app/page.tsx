'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [isLogin, setIsLogin]     = useState(true);
  // ↑ toggle between login and signup form

  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [loading, setLoading]     = useState(false);
  // ↑ prevent double clicks while API is processing

  const router = useRouter();

  async function handleSubmit() {
    // clear previous messages
    setError('');
    setSuccess('');

    // frontend validation
    if (!email || !password) {
      setError('Please fill in both fields');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    // set loading — disable button while waiting
    setLoading(true);

    // pick the right endpoint based on which form is showing
    const endpoint = isLogin ? '/api/login' : '/api/signup';

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    // stop loading
    setLoading(false);

    if (!response.ok) {
      // show error from API
      setError(data.error);
      return;
    }

    if (isLogin) {
      // login success — store token and redirect
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      router.push('/dashboard');
    } else {
      // signup success — show message and switch to login
      setSuccess('Account created. Please login.');
      setIsLogin(true);
      setEmail('');
      setPassword('');
    }
  }

  return (
    <main>
      <h1>{isLogin ? 'Login' : 'Sign Up'}</h1>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <br />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <br />

      <button onClick={handleSubmit} disabled={loading}>
        {loading ? 'Please wait...' : isLogin ? 'Login' : 'Sign Up'}
      </button>
      {/* ↑ button text changes based on state
            disabled during loading — prevents double submit */}

      {error   && <p style={{ color: 'red'   }}>{error}</p>}
      {success && <p style={{ color: 'green' }}>{success}</p>}

      <p>
        {isLogin ? "Don't have an account? " : 'Already have an account? '}
        <button onClick={() => {
          setIsLogin(!isLogin);
          setError('');
          setSuccess('');
        }}>
          {isLogin ? 'Sign Up' : 'Login'}
        </button>
      </p>

    </main>
  );
}