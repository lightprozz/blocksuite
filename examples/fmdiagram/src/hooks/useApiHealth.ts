import { useState, useEffect } from 'react';

interface ApiHealthState {
  isOnline: boolean | null;
  isChecked: boolean;
}

export function useApiHealth(): ApiHealthState {
  const [state, setState] = useState<ApiHealthState>({
    isOnline: null,
    isChecked: false,
  });

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        setState({
          isOnline: data.status === 'ok' && data.hasApiKey,
          isChecked: true,
        });
      })
      .catch(() => {
        setState({ isOnline: false, isChecked: true });
      });
  }, []);

  return state;
}
