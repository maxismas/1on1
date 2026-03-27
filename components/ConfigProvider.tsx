"use client";
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { loadConfig, saveConfig, clearConfig, type AppConfig } from "@/lib/config";

interface ConfigContextValue {
  config: AppConfig | null;
  save: (c: AppConfig) => void;
  clear: () => void;
  ready: boolean;
}

const ConfigContext = createContext<ConfigContextValue>({
  config: null,
  save: () => {},
  clear: () => {},
  ready: false,
});

export function ConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setConfig(loadConfig());
    setReady(true);
  }, []);

  const save = useCallback((c: AppConfig) => {
    saveConfig(c);
    setConfig(c);
  }, []);

  const clear = useCallback(() => {
    clearConfig();
    setConfig(null);
  }, []);

  return (
    <ConfigContext.Provider value={{ config, save, clear, ready }}>
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  return useContext(ConfigContext);
}
