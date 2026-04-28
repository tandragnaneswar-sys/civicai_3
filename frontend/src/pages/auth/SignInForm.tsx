import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "../../contexts/AuthContext";
import { Button, Input, Spinner } from "../../components/ui";

const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type SignInValues = z.infer<typeof signInSchema>;

export function SignInForm() {
  const { login, loginWithGoogle, resetPassword } = useAuth();
  const [error, setError] = useState("");
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetMessage, setResetMessage] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
  });

  const onSubmit = async (data: SignInValues) => {
    setError("");
    try {
      await login(data.email, data.password);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    try {
      await loginWithGoogle();
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    }
  };

  const handleResetPassword = async () => {
    const emailValue = getValues("email");
    if (!emailValue || errors.email) {
      setError("Please enter a valid email address first.");
      return;
    }
    try {
      await resetPassword(emailValue);
      setResetMessage("Password reset link sent to your email.");
      setIsForgotPassword(false);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="flex flex-col space-y-4">
      {error && <div className="rounded-md bg-urgent-red/10 p-3 text-sm text-urgent-red border border-urgent-red/20">{error}</div>}
      {resetMessage && <div className="rounded-md bg-active-green/10 p-3 text-sm text-active-green border border-active-green/20">{resetMessage}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-text-primary">Email</label>
          <Input 
            type="email" 
            placeholder="name@example.com" 
            {...register("email")}
            error={!!errors.email}
          />
          {errors.email && <p className="text-xs text-urgent-red">{errors.email.message}</p>}
        </div>

        {!isForgotPassword && (
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-text-primary">Password</label>
              <button 
                type="button"
                onClick={() => setIsForgotPassword(true)}
                className="text-xs text-data-blue hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <Input 
              type="password" 
              placeholder="••••••••" 
              {...register("password")}
              error={!!errors.password}
            />
            {errors.password && <p className="text-xs text-urgent-red">{errors.password.message}</p>}
          </div>
        )}

        {isForgotPassword ? (
          <div className="flex flex-col space-y-2 pt-2">
            <Button type="button" variant="primary" onClick={handleResetPassword} className="w-full">
              Send Reset Link
            </Button>
            <Button type="button" variant="ghost" onClick={() => setIsForgotPassword(false)} className="w-full">
              Back to Sign In
            </Button>
          </div>
        ) : (
          <Button type="submit" variant="primary" className="w-full mt-2" disabled={isSubmitting}>
            {isSubmitting ? <Spinner className="mr-2 h-4 w-4" /> : null}
            Sign In
          </Button>
        )}
      </form>

      {!isForgotPassword && (
        <>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-surface px-2 text-text-secondary">Or continue with</span>
            </div>
          </div>

          <Button type="button" variant="secondary" onClick={handleGoogleLogin} className="w-full">
            <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
              <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
            </svg>
            Google
          </Button>
        </>
      )}
    </div>
  );
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
