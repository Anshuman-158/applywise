import type { Session } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { authService } from '../../services/auth.service';

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    authService
      .getSession()
      .then((initial) => {
        if (mounted) setSession(initial);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    const unsubscribe = authService.onAuthStateChange((next) => {
      if (mounted) setSession(next);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return { session, user: session?.user ?? null, loading };
}
