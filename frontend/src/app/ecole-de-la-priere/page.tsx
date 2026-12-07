import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, Flame, KeyRound, Mountain, Users } from 'lucide-react';
import { PageHeader } from '@/components/ui';

export const metadata: Metadata = {
  title: 'École de la prière — Le mystère de la chambre haute',
  description:
    'L’École de la prière, branche de l’ESIK, aide chacun à développer une vie de prière personnelle, à grandir dans l’intercession et à persévérer dans la prière avec les autres.',
  alternates: { canonical: '/ecole-de-la-priere' },
};

// Les trois axes de l'école
const axes = [
  { icon: Flame, titre: 'Développer une vie de prière personnelle' },
  { icon: BookOpen, titre: 'Grandir dans l’intercession' },
  { icon: Users, titre: 'Persévérer dans la prière avec les autres' },
];

export default function EcoleDeLaPrierePage() {
  return (
    <div className="overflow-x-hidden">
      <PageHeader
        eyebrow="ESIK — École de la prière"
        title="Le mystère de la chambre haute"
        lead="L’École de la prière est une branche de l’ESIK qui aide chacun à développer une vie de prière personnelle, à grandir dans l’intercession et à persévérer dans la prière avec les autres."
      />

      {/* ── LES TROIS AXES ───────────────────────────────────────────────── */}
      <section className="container-page py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {axes.map(({ icon: Icon, titre }) => (
            <article key={titre} className="card p-8">
              <span className="icon-tile"><Icon className="h-6 w-6" aria-hidden="true" /></span>
              <h2 className="mt-6 font-display text-lg font-semibold text-brand-forest">{titre}</h2>
            </article>
          ))}
        </div>
      </section>

      {/* ── LA CHAMBRE HAUTE ─────────────────────────────────────────────── */}
      <section className="bg-brand-mint py-20 dark:bg-[#0f1f16]">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow bg-white dark:bg-white/5">Le secret de la chambre haute</span>
            <h2 className="section-title mt-4">Un lieu de prière et de révélation</h2>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
            <article className="card p-8 sm:p-10">
              <span className="icon-tile"><Mountain className="h-6 w-6" aria-hidden="true" /></span>
              <h3 className="mt-6 font-display text-xl font-semibold text-brand-forest">À Jérusalem</h3>
              <p className="mt-3 leading-relaxed text-brand-muted">
                À Jérusalem, la chambre haute fut le lieu où les disciples se retrouvaient et persévéraient dans la prière,
                d’un même cœur.
              </p>
              <p className="mt-4 text-sm font-semibold text-brand-emerald">Actes 1.13–14</p>
            </article>

            <article className="card p-8 sm:p-10">
              <span className="icon-tile"><KeyRound className="h-6 w-6" aria-hidden="true" /></span>
              <h3 className="mt-6 font-display text-xl font-semibold text-brand-forest">Seuls avec Jésus</h3>
              <p className="mt-3 leading-relaxed text-brand-muted">
                Dans notre école, la chambre haute évoque aussi ces moments où Jésus se retrouvait en privé avec ses
                disciples, quel que soit le lieu. À ceux du dehors, il parlait en paraboles. Lorsqu’il était seul avec ses
                disciples, il leur en dévoilait le sens.
              </p>
            </article>
          </div>

          <figure className="mx-auto mt-10 max-w-3xl text-center">
            <blockquote className="font-display text-2xl font-semibold leading-snug text-brand-forest sm:text-3xl">
              « C’est à vous qu’a été donné le mystère du royaume de Dieu. »
            </blockquote>
            <figcaption className="mt-4 text-sm font-semibold text-brand-emerald">Marc 4.10–11, 33–34</figcaption>
          </figure>
        </div>
      </section>

      {/* ── CONCLUSION ───────────────────────────────────────────────────── */}
      <section className="container-page py-20">
        <div className="card mx-auto max-w-3xl p-8 text-center sm:p-12">
          <p className="text-lg leading-relaxed text-brand-ink">
            La chambre haute est ainsi un lieu de prière et de révélation des mystères du Royaume. On s’y retire pour
            chercher Dieu, écouter sa Parole et approfondir ce que Jésus enseigne.
          </p>
          <div className="mt-8">
            <Link href="/formations" className="btn-secondary">
              Découvrir les formations <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
