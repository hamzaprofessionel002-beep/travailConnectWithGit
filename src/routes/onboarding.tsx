import { createFileRoute } from "@tanstack/react-router";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";

export const Route = createFileRoute("/onboarding")({
  component: OnboardingFlow,
  head: () => ({
    meta: [
      { title: "Bienvenue — Travail Connect" },
      { name: "description", content: "Choisissez votre rôle et créez votre compte." },
    ],
  }),
});
