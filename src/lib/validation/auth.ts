import { z } from "zod";
import type { Messages } from "@/messages";

export function createSignInSchema(dictionary: Messages) {
  return z.object({
    email: z.string().trim().min(1, dictionary.auth.validation.required).email(dictionary.auth.validation.invalidEmail),
    password: z.string().min(1, dictionary.auth.validation.required).min(8, dictionary.auth.validation.passwordMin),
  });
}

export function createSignUpSchema(dictionary: Messages) {
  return z
    .object({
      firstName: z.string().trim().min(1, dictionary.auth.validation.required),
      lastName: z.string().trim().min(1, dictionary.auth.validation.required),
      gender: z.enum(["female", "male"], { message: dictionary.auth.validation.genderRequired }),
      email: z.string().trim().min(1, dictionary.auth.validation.required).email(dictionary.auth.validation.invalidEmail),
      password: z.string().min(1, dictionary.auth.validation.required).min(8, dictionary.auth.validation.passwordMin),
      confirmPassword: z.string().min(1, dictionary.auth.validation.required),
    })
    .refine((data) => data.password === data.confirmPassword, {
      path: ["confirmPassword"],
      message: dictionary.auth.validation.passwordMatch,
    });
}
