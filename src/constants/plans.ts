// Display-only mirror of simchasync-web/src/lib/subscription-tiers.ts —
// keep the two in sync by hand. Stripe price/product IDs intentionally
// omitted: this catalog is marketing copy; billing happens on the upgrade
// screen later.
export interface PlanDisplay {
  id: "lite" | "full" | "premium";
  name: string;
  price: string;
  tagline: string;
  features: string[];
  popular?: boolean;
}

export const TRIAL_DAYS = 30;

export const PLANS: PlanDisplay[] = [
  {
    id: "lite",
    name: "Lite",
    price: "$29.99",
    tagline: "Everything you need to run your bookings.",
    features: [
      "Booking management",
      "Client CRM",
      "Team invites",
      "Invoice generation & sending",
      "Calendar sync",
      "Hebrew dates & RTL support",
      "File uploads",
    ],
  },
  {
    id: "full",
    name: "Pro",
    price: "$49.99",
    tagline: "Get paid online and track your profit.",
    popular: true,
    features: [
      "Everything in Lite",
      "Accept credit card payments (Stripe)",
      "Payment links & tracking",
      "Expense tracking",
      "Profitability tracking",
      "Per-booking expense management",
      "Financial reports & P&L",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: "$99.99",
    tagline: "Scale with social tools and priority support.",
    features: [
      "Everything in Pro",
      "Social media management — Coming Soon",
      "Multi-platform posting — Coming Soon",
      "Social media analytics — Coming Soon",
      "Priority support",
      "Early access to new features",
    ],
  },
];
