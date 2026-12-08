'use client';

import { useState, useEffect, useCallback } from 'react';
import { AppConfig, DEFAULT_APP_CONFIG, getCachedConfig, fetchAppConfig, persistAppConfig } from './config';

export function useAppConfig() {
  const [config, setConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAppConfig().then(fresh => {
      if (active) { setConfig(fresh); setLoadError(null); }
    }).catch(() => {
      if (active) {
        setConfig(getCachedConfig());
        setLoadError('Konfigurasi server gagal dimuat. Muat ulang sebelum mengubah pengaturan.');
      }
    }).finally(() => { if (active) setLoading(false); });
    const handleUpdate = () => { if (active) setConfig(getCachedConfig()); };
    window.addEventListener('glink_config_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      active = false;
      window.removeEventListener('glink_config_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const updateConfig = useCallback(async (newConfig: AppConfig) => {
    setSaving(true);
    try {
      const result = await persistAppConfig(newConfig);
      if (result.success) setConfig(newConfig);
      return result;
    } finally { setSaving(false); }
  }, []);

  return { config, loading, saving, loadError, updateConfig, headers: config.headers, dropdowns: config.dropdowns };
}
