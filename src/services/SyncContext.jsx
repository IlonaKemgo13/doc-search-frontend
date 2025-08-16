import React, { createContext, useCallback, useContext, useState } from "react";

const SyncCtx = createContext({
  syncTick: 0,
  syncing: false,
  triggerSync: () => {},
});

export const SyncProvider = ({ children }) => {
  const [syncTick, setSyncTick] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const triggerSync = useCallback(() => {
    // flip the tick so all listeners refetch
    setSyncing(true);
    setSyncTick(Date.now());
    // small visual window for the spinner on the button
    setTimeout(() => setSyncing(false), 800);
  }, []);

  return (
    <SyncCtx.Provider value={{ syncTick, syncing, triggerSync }}>
      {children}
    </SyncCtx.Provider>
  );
};

export const useSync = () => useContext(SyncCtx);
