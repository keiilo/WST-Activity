import React, { createContext, useContext, useState } from 'react';

// No login: the "About Me" profile is kept in this browser's localStorage.
const STORAGE_KEY = 'about-me-profile';

const defaultProfile = {
  name: 'Your Name',
  title: '',
  location: '',
  email: '',
  bio: '',
  skills: [],
};

function readProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === 'object') return { ...defaultProfile, ...saved };
  } catch (e) {
    // storage blocked or corrupted — fall back to the default profile
  }
  return defaultProfile;
}

const ProfileContext = createContext({ profile: defaultProfile, updateProfile: () => {} });

export const ProfileProvider = ({ children }) => {
  const [profile, setProfile] = useState(readProfile);

  const updateProfile = (changes) => {
    const next = { ...profile, ...changes };
    setProfile(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return true;
    } catch (e) {
      return false; // shown for this visit, but not remembered
    }
  };

  return <ProfileContext.Provider value={{ profile, updateProfile }}>{children}</ProfileContext.Provider>;
};

export const useProfile = () => useContext(ProfileContext);
