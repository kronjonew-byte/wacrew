"use client";

import type { ReactNode } from "react";
import { Button } from "@/app/components/ui";
import { useTx } from "@/app/components/I18nProvider";

/** Abre a paleta ⌘K (que vive no layout e escuta o evento `cmdk:open`). */
export function Buscar({ children, className }: { children: ReactNode; className?: string }) {
  const tx = useTx();
  return (
    <Button
      variant="subtle"
      aria-label={tx("Buscar ou ir para, atalho Command K")}
      onClick={() => window.dispatchEvent(new Event("cmdk:open"))}
      className={className}
    >
      {children}
    </Button>
  );
}
