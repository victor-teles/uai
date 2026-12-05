"use client";

import { useState } from "react";
import {
  PhoneFieldBr,
  PhoneFieldBrControl,
  PhoneFieldBrDescription,
  PhoneFieldBrError,
  PhoneFieldBrInput,
  PhoneFieldBrKind,
  PhoneFieldBrLabel,
  PhoneFieldBrPrefix,
  type PhoneFieldBrVariant,
  phoneBrToE164,
} from "@/components/ui/uai/phone-field-br";

export function PhoneFieldBrPreview({
  variant = "prefix",
  defaultValue = "+5511987654321",
}: {
  variant?: PhoneFieldBrVariant;
  defaultValue?: string;
}) {
  const [e164, setE164] = useState(() => phoneBrToE164(defaultValue));

  return (
    <PhoneFieldBr
      variant={variant}
      name="telefone"
      defaultValue={defaultValue}
      onValueChange={(_, details) => setE164(details.e164)}
      required
    >
      <PhoneFieldBrLabel>Telefone para contato</PhoneFieldBrLabel>
      <PhoneFieldBrControl>
        <PhoneFieldBrPrefix />
        <PhoneFieldBrInput />
        <PhoneFieldBrKind />
      </PhoneFieldBrControl>
      <PhoneFieldBrDescription>
        {e164 ? `Enviado como ${e164}.` : "Celular ou fixo, com DDD."}
      </PhoneFieldBrDescription>
      <PhoneFieldBrError />
    </PhoneFieldBr>
  );
}
