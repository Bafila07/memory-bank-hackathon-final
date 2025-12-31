import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { supabase } from '../lib/supabase';
import { Session, AuthError } from '@supabase/supabase-js';

// Helper function to format errors
const formatError = (error: any) => {
  if (error instanceof AuthError) {
    return {
      code: error.status || 'unknown',
      message: error.message
    };
  }
  return {
    code: error.code || 'unknown',
    message: error.message || 'An unknown error occurred'
  };
};

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithFace: (faceDescriptor: number[]) => Promise<void>;
  signup: (email: string, password: string, fullName: string, role: 'patient' | 'guardian') => Promise<void>;
  saveFaceDescriptor: (faceDescriptor: number[], email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function useAuthHook(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: string, session: Session | null) => {
      void (async () => {
        console.log('🔔 Auth state changed:', _event, 'has session:', !!session);
        
        if (session?.user) {
          console.log('� Loading profile for user:', session.user.email);
          await loadUserProfile(session.user.id);
        } else {
          console.log('❌ No session');
          setUser(null);
          setIsLoading(false);
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      console.log('🔍 Loading profile for user:', userId);
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) {
        console.error('❌ Error fetching auth user:', formatError(authError));
        throw authError;
      }

      console.log('✅ Auth user fetched:', authData.user?.email);

      // Wait for a short time to ensure the profile is created
      console.log('⏳ Waiting 1 second for profile to be available...');
      await new Promise(resolve => setTimeout(resolve, 1000));

      console.log('🔍 Fetching profile from database...');
      let { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      console.log('Profile query result:', { profile, error: profileError });

      if (profileError) {
        console.error('❌ Error fetching profile:', formatError(profileError));
        throw profileError;
      }

      if (profile) {
        console.log('✅ Profile found:', profile);
        const userData = {
          id: profile.id,
          email: authData.user?.email || '',
          fullName: profile.full_name,
          role: profile.role as 'patient' | 'guardian',
          dateOfBirth: profile.date_of_birth,
          phone: profile.phone,
          avatarUrl: profile.avatar_url,
        };
        console.log('✅ Setting user data:', userData);
        setUser(userData);
      } else {
        console.error('❌ No profile found for user:', userId);
        throw new Error('No profile found');
      }
    } catch (error) {
      console.error('❌ Error in loadUserProfile:', formatError(error));
      setUser(null);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      console.log('🔐 Attempting login for:', email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      console.log('✅ Login successful, user:', data.user?.email);
      if (data.user) {
        await loadUserProfile(data.user.id);
      } else {
        throw new Error('No user data returned after login');
      }
    } catch (error) {
      const formattedError = formatError(error);
      console.error('❌ Login failed:', formattedError);
      setUser(null);
      setIsLoading(false);
      throw new Error(formattedError.message);
    }
  };

  const signup = async (
    email: string,
    password: string,
    fullName: string,
    role: 'patient' | 'guardian'
  ) => {
    setIsLoading(true);
    try {
      console.log('📝 Starting signup process for:', email);

      // Create the auth user (trigger will auto-confirm and create profile)
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: role
          }
        }
      });

      console.log('Signup response:', { authData, signUpError });

      if (signUpError) {
        console.error('Signup error:', signUpError);
        throw signUpError;
      }
      
      if (!authData.user) {
        console.error('No user data returned from signup');
        throw new Error('Signup failed - no user data returned');
      }

      console.log('✅ Auth user created successfully:', authData.user);
      console.log('User ID:', authData.user.id);
      console.log('Email:', authData.user.email);
      
      // Wait a moment for trigger to complete profile creation
      console.log('⏳ Waiting for profile creation...');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      console.log('✅ Signup successful - ready for face registration');

    } catch (error) {
      const formattedError = formatError(error);
      console.error('❌ Signup process failed:', formattedError);
      setUser(null);
      throw new Error(formattedError.message);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const saveFaceDescriptor = async (faceDescriptor: number[], email: string, password: string) => {
    setIsLoading(true);
    try {
      console.log('💾 Logging in to save face descriptor...');
      
      // First, login with email/password
      const { data: authData, error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (loginError) throw loginError;
      if (!authData.user) throw new Error('Login failed');

      console.log('Logged in successfully, saving face descriptor and password...');
      
      const descriptorJSON = JSON.stringify(faceDescriptor);
      
      // Save both face descriptor AND password for password-free face login
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          face_descriptor: descriptorJSON,
          face_login_password: password  // Store password for auto-login
        })
        .eq('id', authData.user.id);
      
      if (updateError) throw updateError;
      
      console.log('Face descriptor and password saved successfully');
      
      // Now load the user profile to complete login
      await loadUserProfile(authData.user.id);
      
    } catch (error) {
      console.error('Error saving face descriptor:', error);
      setUser(null);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithFace = async (faceDescriptor: number[]): Promise<void> => {
    setIsLoading(true);
    try {
      console.log('🎭 Attempting password-free face login...');
      
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, face_descriptor, full_name, email, face_login_password')
        .not('face_descriptor', 'is', null);
      
      if (error) throw error;
      if (!profiles || profiles.length === 0) {
        throw new Error('No registered faces found.');
      }
      
      console.log('📊 Comparing face with', profiles.length, 'registered users...');
      
      let bestMatch: any = null;
      let bestDistance = Infinity;
      
      for (const profile of profiles) {
        try {
          const storedDescriptor = JSON.parse(profile.face_descriptor);
          const distance = euclideanDistance(faceDescriptor, storedDescriptor);
          
          console.log(`📏 Distance to ${profile.full_name}:`, distance);
          
          if (distance < bestDistance) {
            bestDistance = distance;
            bestMatch = profile;
          }
        } catch (e) {
          console.error('❌ Error parsing face descriptor');
        }
      }
      
      const THRESHOLD = 0.6;
      
      if (bestDistance < THRESHOLD && bestMatch) {
        console.log('✅ Face matched!', bestMatch.full_name, 'Distance:', bestDistance);
        
        if (!bestMatch.email || !bestMatch.face_login_password) {
          throw new Error('Face recognized, but auto-login not configured. Please use password login.');
        }

        // Auto-login using saved password!
        console.log('🔐 Auto-logging in as', bestMatch.email);
        const { data: authData, error: loginError } = await supabase.auth.signInWithPassword({
          email: bestMatch.email,
          password: bestMatch.face_login_password
        });

        if (loginError) {
          console.error('Auto-login failed:', loginError);
          throw new Error('Face recognized but auto-login failed. Please use password login.');
        }

        if (authData.user) {
          console.log('✅ Auto-login successful!');
          await loadUserProfile(authData.user.id);
        } else {
          throw new Error('Login failed');
        }
      } else {
        console.log('❌ No match. Distance:', bestDistance);
        throw new Error('Face not recognized. Please try again.');
      }
    } catch (error: any) {
      console.error('❌ Face login failed:', error);
      setUser(null);
      setIsLoading(false);
      throw new Error(error.message || 'Face recognition failed');
    }
  };

  // Helper function to calculate Euclidean distance
  const euclideanDistance = (a: number[], b: number[]): number => {
    return Math.sqrt(
      a.map((x, i) => Math.pow(x - b[i], 2))
        .reduce((sum, val) => sum + val, 0)
    );
  };

  return (
    <AuthContext.Provider value={{ user, login, loginWithFace, signup, saveFaceDescriptor, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = useAuthHook;