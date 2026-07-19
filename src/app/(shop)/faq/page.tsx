import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/auth";
import { FaqAccordion } from "@/components/marketing/faq-accordion";

export const metadata: Metadata = {
  title: "FAQ & Help Center",
  description: "Answers to common questions about DigiVelo.",
};

const fallback = [
  {
    id: "1",
    question: "How does instant delivery work?",
    answer:
      "As soon as your wallet payment clears, the product key is released from our inventory and shown on screen and emailed to you — no waiting.",
  },
  {
    id: "2",
    question: "How do I fund my wallet?",
    answer:
      "Go to Dashboard → Wallet, enter an amount, and pay securely via Paystack. Your balance is credited automatically.",
  },
  {
    id: "3",
    question: "Are refunds available?",
    answer:
      "Yes. If something goes wrong with an order, our team can refund it back to your wallet from the admin panel.",
  },
  {
    id: "4",
    question: "Is my data secure?",
    answer:
      "Every database table is protected by Row-Level Security, payments are verified server-side, and we never expose your keys to other users.",
  },
];

export default async function FaqPage() {
  let faqs = fallback;
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("faqs")
      .select("id, question, answer")
      .order("sort_order");
    if (data && data.length > 0) faqs = data;
  }

  return (
    <div className="mx-auto max-w-3xl px-6 pb-20">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Frequently asked <span className="text-gradient">questions</span>
        </h1>
        <p className="mt-3 text-muted-foreground">
          Everything you need to know about buying on DigiVelo.
        </p>
      </div>
      <div className="mt-10">
        <FaqAccordion faqs={faqs} />
      </div>
    </div>
  );
}
