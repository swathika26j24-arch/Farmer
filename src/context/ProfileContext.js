import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../constants';
import { readStorageJSON, writeStorageJSON } from '../services';

export const DEFAULT_PROFILE = {
  name: '',
  state: 'Tamil Nadu',
  district: '',
  landAcres: '',
  farmerCategory: 'small',
  primaryCrops: [],
  irrigationType: 'borewell',
  annualIncome: '',
};

export const ProfileContext = createContext(null);

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    readStorageJSON(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE).then((saved) => {
      if (mounted) {
        setProfile({ ...DEFAULT_PROFILE, ...(saved || {}) });
        setHydrated(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (hydrated) {
      writeStorageJSON(STORAGE_KEYS.PROFILE, profile);
    }
  }, [profile, hydrated]);

  const updateProfile = useCallback((patch) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
  }, []);

  const value = useMemo(
    () => ({
      profile,
      updateProfile,
      resetProfile,
      hydrated,
    }),
    [profile, updateProfile, resetProfile, hydrated]
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}
