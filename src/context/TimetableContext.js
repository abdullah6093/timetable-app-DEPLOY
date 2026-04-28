import React, { createContext, useContext, useState } from 'react';

const TimetableContext = createContext(null);

export function TimetableProvider({ children }) {
  const [config, setConfig] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  return (
    <TimetableContext.Provider value={{ config, setConfig, result, setResult, loading, setLoading, error, setError }}>
      {children}
    </TimetableContext.Provider>
  );
}

export function useTimetable() {
  return useContext(TimetableContext);
}
