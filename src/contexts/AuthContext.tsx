import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, EmergencyContact } from '../types';
import { secureStorage } from '../utils/storage';
import { databaseService } from '../services/database';
import bcrypt from 'bcryptjs';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateEmergencyContact: (contact: EmergencyContact) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = secureStorage.getUser();
    if (savedUser) {
      setUser(savedUser);
    }
    setIsLoading(false);
  }, []);

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      // Check if user already exists
      let existingUser = null;
      
      if (databaseService.connected) {
        existingUser = await databaseService.getUserByEmail(email);
      } else {
        const savedUser = secureStorage.getUser();
        if (savedUser && savedUser.email === email) {
          existingUser = savedUser;
        }
      }

      if (existingUser) {
        return false; // User already exists
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser: User = {
        id: crypto.randomUUID(),
        name,
        email,
        createdAt: new Date().toISOString(),
      };

      // Store user in database
      if (databaseService.connected) {
        await databaseService.createUser(newUser);
      }

      // Store hashed password separately (in real app, this would be on backend)
      localStorage.setItem('user_auth', hashedPassword);
      localStorage.setItem('user_email', email);
      
      await secureStorage.setUser(newUser);
      setUser(newUser);
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      return false;
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      let savedUser = null;
      
      // Try to get user from database first
      if (databaseService.connected) {
        savedUser = await databaseService.getUserByEmail(email);
      }
      
      // Fallback to local storage
      if (!savedUser) {
        const localUser = secureStorage.getUser();
        if (localUser && localUser.email === email) {
          savedUser = localUser;
        }
      }

      const savedPasswordHash = localStorage.getItem('user_auth');
      const savedEmail = localStorage.getItem('user_email');
      
      if (savedUser && savedEmail === email && savedPasswordHash) {
        const isValidPassword = await bcrypt.compare(password, savedPasswordHash);
        if (isValidPassword) {
          setUser(savedUser);
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    // Don't clear all data on logout, just remove user session
  };

  const updateEmergencyContact = async (contact: EmergencyContact) => {
    if (user) {
      const updatedUser = { ...user, emergencyContact: contact };
      setUser(updatedUser);
      await secureStorage.setUser(updatedUser);
      
      if (databaseService.connected) {
        await databaseService.updateUser(user.id, updatedUser);
      }
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    updateEmergencyContact,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};