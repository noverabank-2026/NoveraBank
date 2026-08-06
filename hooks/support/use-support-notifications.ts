"use client";

import { useCallback, useEffect, useState } from "react";

type State<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

export default function UseSupportNotifications() {
  const [state, setState] = useState<State<unknown>>({
    data: null,
    loading: false,
    error: null,
  });

  const refresh = useCallback(async () => {
    setState((s)=>({...s,loading:true,error:null}));
    try {
      // TODO: Connect to the appropriate /api/support endpoint.
      setState({data:null,loading:false,error:null});
    } catch (error) {
      setState({
        data:null,
        loading:false,
        error:error instanceof Error ? error.message : "Unexpected error",
      });
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    ...state,
    refresh,
  };
}
