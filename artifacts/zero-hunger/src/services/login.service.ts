import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export function useLoginLogic() {
  const { login, register } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onLoginSubmit = async (values: any) => {
    setIsSubmitting(true);
    try {
      await login(values);
      toast({ title: "Welcome back", description: "Successfully logged in." });
    } catch (error: any) {
      toast({ title: "Login failed", description: error.message || "Invalid credentials", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const onRegisterSubmit = async (values: any) => {
    setIsSubmitting(true);
    try {
      await register(values);
      toast({ title: "Account created", description: "You can now log in." });
    } catch (error: any) {
      toast({ title: "Registration failed", description: error.message || "Could not register", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    onLoginSubmit,
    onRegisterSubmit,
    isSubmitting,
  };
}
