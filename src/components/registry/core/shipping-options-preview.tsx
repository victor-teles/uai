"use client";

import { Store, Truck, Zap } from "lucide-react";
import { useRef, useState } from "react";
import {
  ShippingOption,
  ShippingOptionDescription,
  ShippingOptionEstimate,
  ShippingOptionIcon,
  ShippingOptionLabel,
  ShippingOptionPrice,
  ShippingOptionReason,
  ShippingOptions,
  ShippingOptionsCep,
  ShippingOptionsEmpty,
  ShippingOptionsError,
  ShippingOptionsHint,
  ShippingOptionsList,
  ShippingOptionsRetry,
  type ShippingOptionsStatus,
  ShippingOptionsToggle,
  type ShippingOptionsVariant,
} from "@/components/ui/uai/shipping-options";

type Quote = {
  id: string;
  label: string;
  carrier: string;
  estimate: string;
  price: number;
  compareAt?: number;
  unavailable?: string;
};

const icons = { economica: Truck, padrao: Truck, expressa: Zap, retirada: Store };

/** Casa Aroeira ships from Belo Horizonte: a sample quote, resolved locally. */
function quoteFor(cep: string): Quote[] | "out-of-coverage" | "error" {
  if (cep === "00000000") return "error";
  if (/^(69|76|77|78)/.test(cep)) return "out-of-coverage";
  const local = cep.startsWith("3");
  return [
    {
      id: "economica",
      label: "Econômica",
      carrier: "Transportadora Serrana",
      estimate: local ? "4 a 6 dias úteis" : "6 a 9 dias úteis",
      price: local ? 0 : 21.9,
      compareAt: local ? 14.9 : undefined,
    },
    {
      id: "padrao",
      label: "Padrão",
      carrier: "Transportadora Serrana",
      estimate: local ? "2 a 3 dias úteis" : "3 a 5 dias úteis",
      price: local ? 18.9 : 34.9,
    },
    {
      id: "expressa",
      label: "Expressa",
      carrier: "Entrega própria",
      estimate: "Amanhã até 20h",
      price: 39.9,
      unavailable: local ? undefined : "Só para a Grande BH",
    },
    {
      id: "retirada",
      label: local ? "Retirar na loja" : "Retirar em ponto parceiro",
      carrier: local ? "Casa Aroeira Savassi" : "Ponto de retirada perto do CEP",
      estimate: local ? "Pronto em 2 horas" : "5 a 7 dias úteis",
      price: 0,
    },
  ];
}

const firstCep = "01310100";
const firstQuote = quoteFor(firstCep) as Quote[];

export function ShippingOptionsPreview({ variant = "list" }: { variant?: ShippingOptionsVariant }) {
  const [status, setStatus] = useState<ShippingOptionsStatus>("quoted");
  const [options, setOptions] = useState<Quote[]>(firstQuote);
  const [choice, setChoice] = useState("economica");
  const [cep, setCep] = useState(firstCep);
  const request = useRef(0);
  const failures = useRef(0);

  const quote = (next = cep) => {
    const id = ++request.current;
    setStatus("quoting");
    window.setTimeout(() => {
      if (id !== request.current) return;
      // The sample carrier fails once for 00000-000, then answers.
      const result = quoteFor(next);
      if (result === "error" && failures.current++ === 0) return setStatus("error");
      if (result === "out-of-coverage") return setStatus("out-of-coverage");
      const quoted = result === "error" ? (quoteFor(firstCep) as Quote[]) : result;
      const open = quoted.filter((option) => !option.unavailable);
      setOptions(quoted);
      setChoice((current) =>
        open.some((option) => option.id === current) ? current : (open[0]?.id ?? ""),
      );
      setStatus("quoted");
    }, 900);
  };

  return (
    <ShippingOptions
      variant={variant}
      status={status}
      value={choice}
      onValueChange={setChoice}
      name="frete"
    >
      <ShippingOptionsCep
        defaultValue={firstCep}
        onValueChange={(next) => {
          setCep(next);
          request.current += 1;
          setStatus("idle");
        }}
        onLookup={quote}
      />
      <ShippingOptionsHint>
        Informe o CEP para ver prazo e valor. Experimente 30130-110, 69900-000 ou 00000-000.
      </ShippingOptionsHint>
      <ShippingOptionsList skeletonRows={options.length}>
        {options.map((option) => {
          const Icon = icons[option.id as keyof typeof icons];
          return (
            <ShippingOption key={option.id} value={option.id} disabled={!!option.unavailable}>
              <ShippingOptionIcon>
                <Icon strokeWidth={1.75} />
              </ShippingOptionIcon>
              <ShippingOptionLabel>{option.label}</ShippingOptionLabel>
              <ShippingOptionEstimate>{option.estimate}</ShippingOptionEstimate>
              <ShippingOptionDescription>{option.carrier}</ShippingOptionDescription>
              <ShippingOptionReason>{option.unavailable}</ShippingOptionReason>
              <ShippingOptionPrice value={option.price} compareAt={option.compareAt} />
            </ShippingOption>
          );
        })}
      </ShippingOptionsList>
      <ShippingOptionsToggle />
      <ShippingOptionsEmpty>
        <p>Ainda não entregamos nessa região</p>
        <p>Estamos levando a Casa Aroeira para o Norte e o Centro-Oeste. Use outro CEP.</p>
      </ShippingOptionsEmpty>
      <ShippingOptionsError>
        <p>Não conseguimos calcular o frete</p>
        <p>A transportadora não respondeu. Seu CEP continua aqui.</p>
        <ShippingOptionsRetry onClick={() => quote()} />
      </ShippingOptionsError>
    </ShippingOptions>
  );
}
