import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';

export default function ParentGate({ children }) {
  const [state, setState] = useState('loading');

  useEffect(() => {
    supabase.from('parent_consent').select('approved').maybeSingle()
      .then(({ data, error }) => {
        if (error) setState('error');
        else setState(!data || data.approved ? 'open' : 'waiting');
      });
  }, []);

  if (state === 'open') return children;
  if (state === 'loading') return <p className="center">Loading...</p>;
  return (
    <div className="panel">
      <h2>&#129418; {state === 'waiting' ? 'Waiting for your parent' : 'Something went wrong'}</h2>
      <p>{state === 'waiting' ? 'Lessons open after a parent approves your account.' : 'Please refresh the page.'}</p>
    </div>
  );
}
