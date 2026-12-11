// Authentication + user profile management.
// Roles are NEVER taken from the registration form: every new user is a
// "customer". Admins are set manually in the Firestore console, and the
// Firestore rules stop users from changing their own role.
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  deleteUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase';

function ensureAuthReady() {
  if (!isFirebaseConfigured || !auth || !db) {
    throw new Error(
      'Firebase is not configured. Please check VITE_FIREBASE_* variables in .env.'
    );
  }
}

/**
 * Register a new customer in Firebase Authentication AND Firestore users/{uid}.
 * Strictly uses the fields permitted by firestore.rules:
 * uid, name, email, phone, role ('customer'), createdAt.
 * Never stores passwords in Firestore.
 */
export async function registerCustomer({ name, email, password, phone = '' }) {
  ensureAuthReady();
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim();
  const cleanPhone = String(phone || '').trim();

  if (!cleanName || !cleanEmail || !password) {
    throw new Error('Full name, email, and password are required.');
  }

  const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);

  try {
    await updateProfile(cred.user, { displayName: cleanName });

    const profileData = {
      uid: cred.user.uid,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      role: 'customer', // fixed. Not chosen by the user
      createdAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', cred.user.uid), profileData);

    // Read back the saved document so serverTimestamp and persisted fields are verified
    const savedProfile = await getUserProfile(cred.user.uid);
    return savedProfile || { ...profileData, createdAt: null };
  } catch (profileError) {
    // Handle incomplete registration safely if Firestore write fails after Auth creation
    try {
      await deleteUser(cred.user);
    } catch {
      await signOut(auth).catch(() => {});
    }
    const reason = profileError?.message || 'Firestore profile write failed';
    throw new Error(
      `Account registration could not be completed because saving your Firestore profile failed (${reason}). No incomplete session was kept.`
    );
  }
}

/** Get a user's profile document from users/{uid} (or null). */
export async function getUserProfile(uid) {
  ensureAuthReady();
  if (!uid) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

/** Customer login. Retrieves existing profile from Firestore users/{uid}. */
export async function loginCustomer(email, password) {
  ensureAuthReady();
  const cred = await signInWithEmailAndPassword(auth, String(email).trim(), password);
  const profile = await getUserProfile(cred.user.uid);
  if (!profile) {
    await signOut(auth).catch(() => {});
    throw new Error(
      'Authentication succeeded, but no customer profile exists in Firestore for this account. Please sign up or contact support.'
    );
  }
  return profile;
}

/** Admin login. Signs the user out again if their role is not "admin". */
export async function loginAdmin(email, password) {
  ensureAuthReady();
  const cred = await signInWithEmailAndPassword(auth, String(email).trim(), password);
  const profile = await getUserProfile(cred.user.uid);
  if (!profile || profile.role !== 'admin') {
    await signOut(auth);
    throw new Error('This account does not have admin access.');
  }
  return profile;
}

export async function logout() {
  ensureAuthReady();
  await signOut(auth);
}

/** Send password reset email via Firebase Auth. */
export async function resetPassword(email) {
  ensureAuthReady();
  await sendPasswordResetEmail(auth, String(email).trim());
}

/** True if the given user (default: current user) is an admin. */
export async function isAdmin(uid = auth?.currentUser?.uid) {
  if (!uid || !isFirebaseConfigured) return false;
  const profile = await getUserProfile(uid);
  return profile?.role === 'admin';
}

/**
 * Update the allowed profile fields (name, phone) of the current user.
 * Matches firestore.rules: affectedKeys().hasOnly(['name', 'phone']).
 */
export async function updateUserProfile(uid, { name, phone }) {
  ensureAuthReady();
  if (!uid) throw new Error('User ID is required to update profile.');
  const data = {};
  if (name !== undefined) data.name = String(name).trim();
  if (phone !== undefined) data.phone = String(phone).trim();
  if (Object.keys(data).length === 0) {
    throw new Error('No profile fields provided to update.');
  }
  await updateDoc(doc(db, 'users', uid), data);
  if (auth.currentUser && auth.currentUser.uid === uid && data.name) {
    await updateProfile(auth.currentUser, { displayName: data.name }).catch(() => {});
  }
  return getUserProfile(uid);
}

/**
 * Listen to login state. Callback gets { user, profile, profileError }.
 * Returns the unsubscribe function. Use it inside a React context/useEffect.
 */
export function subscribeToAuth(callback) {
  if (!isFirebaseConfigured || !auth) {
    callback({ user: null, profile: null, profileError: '' });
    return () => {};
  }
  return onAuthStateChanged(auth, async (user) => {
    if (!user) return callback({ user: null, profile: null, profileError: '' });
    try {
      const profile = await getUserProfile(user.uid);
      if (!profile) {
        callback({
          user,
          profile: null,
          profileError:
            'Your account is signed in, but its Firestore profile document was not found yet.',
        });
        return;
      }
      callback({ user, profile, profileError: '' });
    } catch (err) {
      callback({
        user,
        profile: null,
        profileError: err?.message || 'Unable to load customer profile from Firestore.',
      });
    }
  });
}
