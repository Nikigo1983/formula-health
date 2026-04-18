import { en } from "./en";
import { ru } from "./ru";

export const messages = {
  ru,
  en,
} as const;

export type Messages = (typeof messages)[keyof typeof messages];
