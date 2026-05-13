'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Nango from '@nangohq/frontend';

export default function Dashboard() {

  const [user, setUser]             = useState<{id: number, email: string, role: string} | null>(null);
  const [mounted, setMounted]       = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [gmailConnected, setGmailConnected] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/');
      return;
    }
    setUser(JSON.parse(stored));
  }, []);

  if (!mounted) return null;
  if (!user) return <p>Loading...</p>;

 async function handleConnectGmail() {
  setConnecting(true);

  try {
    // Step 1 — get session token from your backend
    const response = await fetch(`/api/auth/connect?userId=${user!.id}`);
    const data = await response.json();

    if (!response.ok) {
      alert(data.error);
      setConnecting(false);
      return;
    }

    console.log('Token received:', data.token);

    // Step 2 — open Nango connect UI with session token
    // this is the correct approach for this version
    const nango = new Nango();

    const connect = nango.openConnectUI({
      onEvent: (event: { type: string }) => {
        console.log('Nango event:', event);

        if (event.type === 'close') {
          setConnecting(false);
        } else if (event.type === 'connect') {
          // connection successful
          setGmailConnected(true);
          setConnecting(false);
          alert('Gmail connected successfully!');
        }
      }
    });

    // Step 3 — set the session token AFTER opening UI
    connect.setSessionToken(data.token);
    // ↑ this is the correct way — open first, then set token

  } catch (err) {
    console.error('Full error:', err);
    alert('Failed to connect Gmail. Please try again.');
    setConnecting(false);
  }
}

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    fetch('/api/logout', { method: 'POST' })
      .then(() => router.push('/'));
  }

  return (
    <main>
      <h1>Dashboard</h1>
      <p>Welcome, {user.email}</p>
      <p>Role: {user.role}</p>

      <hr />

      <h2>Connected Apps</h2>

      <button
        onClick={handleConnectGmail}
        disabled={connecting || gmailConnected}
      >
        {gmailConnected
          ? '✅ Gmail Connected'
          : connecting
          ? 'Connecting...'
          : 'Connect Gmail'}
      </button>

      <hr />

      <button onClick={handleLogout}>Logout</button>
    </main>
  );
}