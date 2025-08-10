
import React, { createContext, useState, useContext, useEffect } from "react";
import { toast } from "@/hooks/use-toast";

type TempUser = {
  id: string;
  email: string;
  username: string;
};

type TempAuthContextType = {
  user: TempUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, username: string) => Promise<void>;
  logout: () => void;
};

const TempAuthContext = createContext<TempAuthContextType>({
  user: null,
  isLoading: false,
  login: async () => {},
  signup: async () => {},
  logout: () => {},
});

export const useTempAuth = () => useContext(TempAuthContext);

export const TempAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<TempUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check for existing user in localStorage
    const storedUser = localStorage.getItem('temp_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        localStorage.removeItem('temp_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check if user exists in localStorage users list
    const users = JSON.parse(localStorage.getItem('temp_users') || '[]');
    const existingUser = users.find((u: any) => u.email === email && u.password === password);
    
    if (existingUser) {
      const tempUser: TempUser = {
        id: existingUser.id,
        email: existingUser.email,
        username: existingUser.username,
      };
      setUser(tempUser);
      localStorage.setItem('temp_user', JSON.stringify(tempUser));
      toast({
        title: "Login successful!",
        description: `Welcome back, ${existingUser.username}!`,
      });
    } else {
      toast({
        title: "Login failed",
        description: "Invalid email or password",
        variant: "destructive",
      });
      throw new Error("Invalid credentials");
    }
    
    setIsLoading(false);
  };

  const signup = async (email: string, password: string, username: string) => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('temp_users') || '[]');
    const existingUser = users.find((u: any) => u.email === email);
    
    if (existingUser) {
      toast({
        title: "Signup failed",
        description: "User with this email already exists",
        variant: "destructive",
      });
      throw new Error("User already exists");
    }
    
    // Create new user
    const newUser = {
      id: `temp_${Date.now()}`,
      email,
      password,
      username,
    };
    
    users.push(newUser);
    localStorage.setItem('temp_users', JSON.stringify(users));
    
    const tempUser: TempUser = {
      id: newUser.id,
      email: newUser.email,
      username: newUser.username,
    };
    
    setUser(tempUser);
    localStorage.setItem('temp_user', JSON.stringify(tempUser));
    
    toast({
      title: "Signup successful!",
      description: `Welcome, ${username}!`,
    });
    
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('temp_user');
    toast({
      title: "Logged out",
      description: "You have been logged out successfully",
    });
  };

  return (
    <TempAuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </TempAuthContext.Provider>
  );
};

export default TempAuthContext;
