import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../../lib/firebase";
import { Button, Input, Spinner } from "../../components/ui";
import { CheckCircle2 } from "lucide-react";

const registerSchema = z.object({
  orgName: z.string().min(2, "Organization name is required"),
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().min(10, "Valid phone number is required"),
  zone: z.string().min(2, "City/Zone is required"),
});

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterValues) => {
    setError("");
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      // Create user doc
      await setDoc(doc(db, "users", user.uid), {
        email: data.email,
        display_name: data.fullName,
        role: "ngo_admin",
        status: "pending",
        phone: data.phone,
        orgName_pending: data.orgName, // Super admin will use this to create org
        zone: data.zone,
        created_at: new Date().toISOString()
      });

      // Sign out immediately so they stay on the "Pending Approval" screen
      // and don't bypass to dashboard since their custom claims aren't set yet
      await auth.signOut();

      setIsSuccess(true);
    } catch (err: unknown) {
      const code = getErrorCode(err);
      const message = err instanceof Error ? err.message : String(err);
      console.error("DEBUG: Register NGO Error", { code, message, fullError: err });
      if (code === "auth/email-already-in-use") {
        setError("This email is already registered.");
      } else {
        setError(`Failed to create account (${code}). Please try again.`);
      }
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 py-8 text-center animate-in fade-in">
        <CheckCircle2 className="h-12 w-12 text-active-green" />
        <h3 className="text-xl font-display font-bold text-civic-ink">Application Received</h3>
        <p className="text-sm text-text-secondary">
          Your NGO account has been created and is currently <span className="font-bold text-pending-amber">Pending Approval</span>. 
          Our team will review your details and activate your dashboard access shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-4">
      {error && <div className="rounded-md bg-urgent-red/10 p-3 text-sm text-urgent-red border border-urgent-red/20">{error}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-text-primary">Organization Name</label>
          <Input placeholder="Hope Foundation" {...register("orgName")} error={!!errors.orgName} />
          {errors.orgName && <p className="text-xs text-urgent-red">{errors.orgName.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-text-primary">Your Name</label>
            <Input placeholder="John Doe" {...register("fullName")} error={!!errors.fullName} />
            {errors.fullName && <p className="text-xs text-urgent-red">{errors.fullName.message}</p>}
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-text-primary">Phone</label>
            <Input placeholder="+91 9876543210" {...register("phone")} error={!!errors.phone} />
            {errors.phone && <p className="text-xs text-urgent-red">{errors.phone.message}</p>}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-text-primary">City / Zone</label>
          <Input placeholder="Mumbai, MH" {...register("zone")} error={!!errors.zone} />
          {errors.zone && <p className="text-xs text-urgent-red">{errors.zone.message}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-text-primary">Email</label>
          <Input type="email" placeholder="name@example.com" {...register("email")} error={!!errors.email} />
          {errors.email && <p className="text-xs text-urgent-red">{errors.email.message}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-text-primary">Password</label>
          <Input type="password" placeholder="••••••••" {...register("password")} error={!!errors.password} />
          {errors.password && <p className="text-xs text-urgent-red">{errors.password.message}</p>}
        </div>

        <Button type="submit" variant="primary" className="w-full mt-2" disabled={isSubmitting}>
          {isSubmitting ? <Spinner className="mr-2 h-4 w-4" /> : null}
          Register NGO
        </Button>
      </form>
    </div>
  );
}

function getErrorCode(error: unknown): string {
  return typeof error === "object" && error !== null && "code" in error
    ? String((error as { code?: unknown }).code)
    : "unknown";
}
