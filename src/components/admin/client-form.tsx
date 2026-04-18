"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/auth/form-field";
import { Card } from "@/components/ui/card";
import type { Profile } from "@/types/database";

type ClientFormProps = {
  mode: "create" | "edit";
  emailReadOnly?: string;
  userId?: string;
  submitLabel: string;
  onSubmit: (formData: FormData) => Promise<void>;
  labels: Record<string, string>;
  initial?: Partial<Profile>;
};

export function ClientForm({ mode, emailReadOnly, userId, submitLabel, onSubmit, labels, initial }: ClientFormProps) {
  const [isPending, startTransition] = useTransition();

  return (
    <Card>
      <form
        className="space-y-4"
        action={(formData) => {
          startTransition(async () => {
            await onSubmit(formData);
          });
        }}
      >
        {userId ? <input type="hidden" name="user_id" value={userId} /> : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={labels.firstName} htmlFor="first_name">
            <Input id="first_name" name="first_name" defaultValue={initial?.first_name || ""} required />
          </FormField>
          <FormField label={labels.lastName} htmlFor="last_name">
            <Input id="last_name" name="last_name" defaultValue={initial?.last_name || ""} required />
          </FormField>
        </div>

        <FormField label={labels.email} htmlFor="email">
          <Input id="email" name="email" type="email" defaultValue={emailReadOnly || initial?.email || ""} required readOnly={mode === "edit"} />
        </FormField>

        {mode === "create" ? (
          <FormField label={labels.password} htmlFor="password">
            <Input id="password" name="password" type="password" minLength={8} required />
          </FormField>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={labels.phone} htmlFor="phone">
            <Input id="phone" name="phone" defaultValue={initial?.phone || ""} />
          </FormField>
          <FormField label={labels.birthDate} htmlFor="birth_date">
            <Input id="birth_date" name="birth_date" type="date" defaultValue={initial?.birth_date || ""} />
          </FormField>
          <FormField label={labels.gender} htmlFor="gender">
            <Input id="gender" name="gender" defaultValue={initial?.gender || ""} />
          </FormField>
          <FormField label={labels.country} htmlFor="country">
            <Input id="country" name="country" defaultValue={initial?.country || ""} />
          </FormField>
          <FormField label={labels.city} htmlFor="city">
            <Input id="city" name="city" defaultValue={initial?.city || ""} />
          </FormField>
          <FormField label={labels.status} htmlFor="status">
            <Input id="status" name="status" defaultValue={initial?.status || "active"} />
          </FormField>
        </div>

        <Button type="submit" isLoading={isPending}>
          {submitLabel}
        </Button>
      </form>
    </Card>
  );
}
