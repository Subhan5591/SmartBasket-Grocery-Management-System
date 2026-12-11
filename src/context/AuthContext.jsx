// Global login state. Wrap the app once in <AuthProvider>, then call useAuth()
// from any component.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  subscribeToAuth,
  registerCustomer as registerCustomerService,
  loginCustomer as loginCustomerService,
  loginAdmin,
  logout,
  resetPassword,
  getUserProfile,
  updateUserProfile as updateUserProfileService,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // Firebase auth user (has .uid, .email)
  const [profile, setProfile] = useState(null); // Firestore profile (name, role, phone, ...)
  const [profileError, setProfileError] = useState('');
  const [loading, setLoading] = useState(true); // true until Firebase has checked login state

  useEffect(() => {
    const unsubscribe = subscribeToAuth(
      ({ user: authUser, profile: userProfile, profileError: errMsg }) => {
        setUser(authUser);
        setProfile(userProfile);
        setProfileError(errMsg || '');
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  const refreshProfile = useCallback(
    async (uidOverride) => {
      const targetUid = uidOverride || user?.uid;
      if (!targetUid) return null;
      const latest = await getUserProfile(targetUid);
      setProfile(latest);
      setProfileError(
        latest ? '' : 'Customer profile document was not found in Firestore.'
      );
      return latest;
    },
    [user?.uid]
  );

  const registerCustomer = useCallback(async (payload) => {
    const savedProfile = await registerCustomerService(payload);
    setProfile(savedProfile);
    setProfileError('');
    return savedProfile;
  }, []);

  const loginCustomer = useCallback(async (email, password) => {
    const loadedProfile = await loginCustomerService(email, password);
    setProfile(loadedProfile);
    setProfileError('');
    return loadedProfile;
  }, []);

  const updateUserProfile = useCallback(
    async (updates) => {
      if (!user?.uid) {
        throw new Error('You must be signed in to update your profile.');
      }
      const updated = await updateUserProfileService(user.uid, updates);
      setProfile(updated);
      setProfileError('');
      return updated;
    },
    [user?.uid]
  );

  const value = {
    user,
    profile,
    profileError,
    loading,
    isLoggedIn: !!user,
    isAdmin: profile?.role === 'admin',
    registerCustomer,
    loginCustomer,
    loginAdmin,
    logout,
    resetPassword,
    refreshProfile,
    updateUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>.');
  return ctx;
}
