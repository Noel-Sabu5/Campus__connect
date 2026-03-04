import { create } from "zustand";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { User } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface AuthState {
  user: User | null;
  token: string | null;
  setUser: (user: User | null, token: string | null) => void;
  logout: () => void;
}

// Check localStorage for existing session
const storedUser = localStorage.getItem("mock_user");
const storedToken = localStorage.getItem("mock_token");

export const useAuthStore = create<AuthState>((set) => ({
  user: storedUser ? JSON.parse(storedUser) : null,
  token: storedToken ? storedToken : null,
  setUser: (user, token) => {
    if (user && token) {
      localStorage.setItem("mock_user", JSON.stringify(user));
      localStorage.setItem("mock_token", token);
    } else {
      localStorage.removeItem("mock_user");
      localStorage.removeItem("mock_token");
    }
    set({ user, token });
  },
  logout: () => {
    localStorage.removeItem("mock_user");
    localStorage.removeItem("mock_token");
    set({ user: null, token: null });
    window.location.href = "/login";
  }
}));

export function useLogin() {
  const setUser = useAuthStore((state) => state.setUser);
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (credentials: { username: string; password: string }) => {
      // Real API call
      const res = await fetch(api.auth.login.path, {
        method: api.auth.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      
      if (!res.ok) {
        throw new Error("Invalid credentials");
      }
      
      const data = await res.json();
      return api.auth.login.responses[200].parse(data);
    },
    onSuccess: (data) => {
      setUser(data.user, data.token);
      window.location.href = "/";
    },
    onError: (error) => {
      toast({
        title: "Login Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });
}
