export const PLANS = {
  gratuit: { maxPatients: 50, sms: false, pdf: false, label: "Gratuit" },
  pro: { maxPatients: Infinity, sms: true, pdf: true, label: "Pro" },
} as const;

type PlanKey = keyof typeof PLANS;

function plan(p: string) {
  return PLANS[(p as PlanKey) in PLANS ? (p as PlanKey) : "gratuit"];
}

export function canAddPatient(cabPlan: string, count: number) {
  return count < plan(cabPlan).maxPatients;
}

export function canSendSMS(cabPlan: string) {
  return plan(cabPlan).sms;
}

export function canGeneratePDF(cabPlan: string) {
  return plan(cabPlan).pdf;
}

export function planLabel(cabPlan: string) {
  return plan(cabPlan).label;
}
