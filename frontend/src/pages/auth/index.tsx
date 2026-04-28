import { useState } from "react";
import { SignInForm } from "./SignInForm";
import { RegisterForm } from "./RegisterForm";
import { PageWrapper } from "../../components/layout/PageWrapper";

export function AuthPage() {
  const [activeTab, setActiveTab] = useState<"signin" | "register">("signin");

  return (
    <PageWrapper className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-civic-paper">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-8 shadow-md">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-bold text-civic-ink">CivicAI</h1>
          <p className="mt-2 text-sm text-text-secondary">Smart Resource Allocation Platform</p>
        </div>

        <div className="mb-6 flex rounded-lg bg-surface-elevated p-1">
          <button
            onClick={() => setActiveTab("signin")}
            className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
              activeTab === "signin"
                ? "bg-surface text-civic-ink shadow-sm"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setActiveTab("register")}
            className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
              activeTab === "register"
                ? "bg-surface text-civic-ink shadow-sm"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Register NGO
          </button>
        </div>

        {activeTab === "signin" ? <SignInForm /> : <RegisterForm />}
      </div>
    </PageWrapper>
  );
}
