import Link from "next/link";
import { SiteFrame } from "@/components/site-frame";

export default function NotFound() {
  return (
    <SiteFrame>
      <section className="dossier space-y-3 p-6">
        <p className="kicker">No está</p>
        <h1 className="font-heading text-4xl">Esa ficha no existe</h1>
        <p className="text-sm text-[#3d342c]">El enlace puede estar incompleto o la ficha ya se eliminó.</p>
        <Link href="/" className="inline-block text-sm font-medium text-[#8c3418] underline-offset-2 hover:underline">
          Ir al cuestionario
        </Link>
      </section>
    </SiteFrame>
  );
}
