"use client";

import { useState } from "react";
import {
  PasswordField,
  PasswordFieldCapsLock,
  PasswordFieldControl,
  PasswordFieldError,
  PasswordFieldInput,
  PasswordFieldLabel,
  PasswordFieldRequirement,
  PasswordFieldRequirements,
  PasswordFieldReveal,
  PasswordFieldStrength,
  type PasswordFieldVariant,
} from "@/components/ui/uai/password-field";

const hasLength = (value: string) => value.length >= 12;
const hasMixedCase = (value: string) => /[a-z]/.test(value) && /[A-Z]/.test(value);
const hasNumber = (value: string) => /\d/.test(value);
const hasSymbol = (value: string) => /[^A-Za-z0-9]/.test(value);

export function PasswordFieldPreview({ variant = "stacked" }: { variant?: PasswordFieldVariant }) {
  const [value, setValue] = useState("harbor-lights7");
  const [touched, setTouched] = useState(false);
  const valid = [hasLength, hasMixedCase, hasNumber, hasSymbol].every((test) => test(value));
  return (
    <PasswordField
      variant={variant}
      value={value}
      onValueChange={setValue}
      required
      invalid={touched && !valid}
    >
      <PasswordFieldLabel>New password</PasswordFieldLabel>
      <PasswordFieldControl>
        <PasswordFieldInput name="new-password" onBlur={() => setTouched(true)} />
        <PasswordFieldReveal />
      </PasswordFieldControl>
      <PasswordFieldCapsLock />
      <PasswordFieldStrength />
      <PasswordFieldRequirements>
        <PasswordFieldRequirement test={hasLength}>12 or more characters</PasswordFieldRequirement>
        <PasswordFieldRequirement test={hasMixedCase}>
          Upper and lowercase letters
        </PasswordFieldRequirement>
        <PasswordFieldRequirement test={hasNumber}>A number</PasswordFieldRequirement>
        <PasswordFieldRequirement test={hasSymbol}>A symbol, like - or !</PasswordFieldRequirement>
      </PasswordFieldRequirements>
      <PasswordFieldError>Meet every requirement to save the new password.</PasswordFieldError>
    </PasswordField>
  );
}
