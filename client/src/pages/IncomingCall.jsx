import { useEffect, useState } from 'react';
import { supabase } from "../services/supabase";

export default function IncomingCall() {
  const [userId, setUserId] = useState(null);
  const [caller, setCaller] = useState(null);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    let stopped = false;
    let channel;

    async function listen() {
      await supabase.realtime.setAuth();
      if (stopped) return;
      channel = supabase.channel('ring-' + userId, { config: { private: true } });
      channel.on('broadcast', { event: 'ring' }, ({ payload }) => {
        if (!window.location.pathname.startsWith('/call/')) setCaller(payload.from);
      });
      channel.subscribe();
    }

    listen();

    return () => {
      stopped = true;
      if (channel) supabase.removeChannel(channel);
      setCaller(null);
    };
  }, [userId]);

  if (!caller) return null;

  return (
    <div role="alert" style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 1000,
      padding: 16, borderRadius: 8, background: '#12263a', color: '#fff' }}>
      <p>Your partner is calling</p>
      <a href={'/call/' + caller} style={{ color: '#ffc857', marginRight: 16 }}>Answer</a>
      <button onClick={() => setCaller(null)}>Ignore</button>
    </div>
  );
}
