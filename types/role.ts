export const Role = {
  ADMIN: "ADMIN" as const,
  BUYER:  "BUYER"  as const,
};
export type Role = (typeof Role)[keyof typeof Role]; 