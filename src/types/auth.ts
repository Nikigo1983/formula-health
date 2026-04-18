export type AuthMode = "signin" | "signup";
export type Locale = "ru" | "en";

export type SignInFormValues = {
  email: string;
  password: string;
};

export type SignUpGender = "female" | "male";

export type SignUpFormValues = {
  firstName: string;
  lastName: string;
  gender: SignUpGender | "";
  email: string;
  password: string;
  confirmPassword: string;
};
