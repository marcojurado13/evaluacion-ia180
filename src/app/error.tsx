"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <section className="dossier space-y-4 p-6">
        <p className="kicker">Algo falló</p>
        <h1 className="font-heading text-4xl">No se pudo abrir esta página</h1>
        <p className="text-sm text-[#3d342c]">La ficha no se perdió por esto. Intenta de nuevo.</p>
        <Button type="button" size="xl" onClick={reset}>
          Reintentar
        </Button>
      </section>
    </main>
  );
}
