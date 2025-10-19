import React, { createContext, useState, useContext, useEffect } from 'react';
import { UserProfile } from '../types';
import { initGapiClient, initGisClient, handleAuthClick, handleSignoutClick } from '../services/googleApiService';

// FIX: Declare gapi to inform TypeScript that it's a global variable.
declare const gapi: any;

interface AuthContextType {
  isSignedIn: boolean;
  userProfile: UserProfile | null;
  isGapiInitialized: boolean;
  isGisInitialized: boolean;
  signIn: () => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isGapiInitialized, setGapiInitialized] = useState(false);
  const [isGisInitialized, setGisInitialized] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      await initGapiClient(() => setGapiInitialized(true));
      initGisClient(updateSignInStatus);
    };
    initialize();
  }, []);
  
  const updateSignInStatus = (signedIn: boolean) => {
    setIsSignedIn(signedIn);
    if (signedIn) {
      const gUser = gapi.auth2.getAuthInstance().currentUser.get();
      const profile = gUser.getBasicProfile();
      setUserProfile({
        name: profile.getName(),
        email: profile.getEmail(),
        imageUrl: profile.getImageUrl(),
      });
    } else {
      setUserProfile(null);
    }
  };

  const signIn = () => {
    handleAuthClick();
  };
  
  const signOut = () => {
    handleSignoutClick();
  };

  const value = {
    isSignedIn,
    userProfile,
    isGapiInitialized,
    isGisInitialized,
    signIn,
    signOut
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};