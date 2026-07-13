export const colors = {
  primary: "#2563EB",
  onPrimary: "#FFFFFF",
  background: "#FFFFFF",
  cardTranslucent: "rgba(255, 255, 255, 0.82)",
  foreground: "#0F172A",
  muted: "#64748B",
  mutedBackground: "#F1F5F9",
  border: "#CBD5E1",
  destructive: "#DC2626",
  disabled: "#94A3B8",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  md: 8,
  lg: 12,
  xl: 24,
} as const;

// Soft, low-saturation color blobs layered over a flat base to fake a
// mesh-gradient look using plain Views — no native gradient module needed,
// so no rebuild is required to see it.
export const meshGradient = {
  base: "#F8FAFC",
  blobBlue: "rgba(37, 99, 235, 0.14)",
  blobAmber: "rgba(245, 158, 11, 0.10)",
};

// Classic navy-and-gold palette for the auth screens — elegant, timeless,
// suited to the Jewish simcha/wedding world the product serves.
export const classic = {
  navy: "#0D1F3C",
  navyDeep: "#091731",
  navyBlob: "rgba(30, 58, 110, 0.55)",
  goldBlob: "rgba(199, 161, 85, 0.16)",
  gold: "#C7A155",
  goldLight: "#DDBE7E",
  cream: "#F8F6F0",
  cardBackground: "rgba(252, 251, 247, 0.96)",
  onGold: "#0D1F3C",
  mutedOnCream: "#6B6455",
  borderOnCream: "#D9D2C3",
};

export const fontFamily = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semiBold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
} as const;

export const touchTarget = {
  minHeight: 48,
} as const;
