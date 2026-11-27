'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { HouseholdProfile, DEFAULT_GUEST_PROFILE } from '../../types/profile';

interface ProfileContextType {
  profile: HouseholdProfile;
  updateProfile: (updates: Partial<HouseholdProfile>) => void;
  resetToDefault: () => void;
  deleteProfileData: () => void;
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  isLoaded: boolean;
}

const STORAGE_KEY = 'breathewise_household_profile_v1';

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<HouseholdProfile>(DEFAULT_GUEST_PROFILE);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        queueMicrotask(() => {
          setProfile(parsed);
          setIsLoaded(true);
        });
      } else {
        // Auto-prompt onboarding for new visitors
        queueMicrotask(() => {
          setIsOnboardingOpen(false); // Can open or keep default demonstration
          setIsLoaded(true);
        });
      }
    } catch (e) {
      console.error('Failed to load profile from local storage', e);
      queueMicrotask(() => {
        setIsLoaded(true);
      });
    }
  }, []);

  const updateProfile = (updates: Partial<HouseholdProfile>) => {
    setProfile((prev) => {
      const updated = {
        ...prev,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save profile to local storage', e);
      }
      return updated;
    });
  };

  const resetToDefault = () => {
    setProfile(DEFAULT_GUEST_PROFILE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }
  };

  const deleteProfileData = () => {
    resetToDefault();
  };

  return (
    <ProfileContext.Provider
      value={{
        profile,
        updateProfile,
        resetToDefault,
        deleteProfileData,
        isOnboardingOpen,
        setIsOnboardingOpen,
        isLoaded,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}
