import { z } from "zod";

const emailAddress = z.email().max(254).transform(email => email.toLowerCase());
export const signupRequestSchema = z.strictObject({
  email: emailAddress,
  recovery: emailAddress,
  name: z.string().trim().min(1).max(120),
  password: z.string().min(8).max(200),
  confirmation: z.string().min(8).max(200),
  organization: z.string().trim().min(2).max(120),
}).refine(data => data.password === data.confirmation, {
  path: ["confirmation"], message: "Las contraseñas no coinciden",
});

const code = z.string().regex(/^\d{6}$/);
export const signupVerificationSchema = z.strictObject({
  challenge: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  recoveryCode: code,
  accessCode: code.optional(),
});
