import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = { title: "Refund Policy" };

export default function RefundPolicyPage() {
  return (
    <LegalPage title="Refund Policy" updated="July 2026">
      <p>
        We want you to be confident in every purchase. This policy explains when
        refunds are available.
      </p>

      <h2>1. Instant digital goods</h2>
      <p>
        Because products are delivered instantly and are non-returnable by
        nature, purchases are generally final once the key has been delivered.
      </p>

      <h2>2. When you qualify for a refund</h2>
      <ul>
        <li>The delivered key is invalid or does not work as described.</li>
        <li>You were charged but no product was delivered.</li>
        <li>A duplicate charge occurred due to a technical error.</li>
      </ul>

      <h2>3. How refunds work</h2>
      <p>
        Approved refunds are credited back to your DigiVelo wallet balance,
        usually within a few hours of review. Wallet funds can be used for any
        future purchase.
      </p>

      <h2>4. How to request a refund</h2>
      <p>
        Open a support ticket from your dashboard with your order number and a
        short description of the issue. Our team will review and respond
        promptly.
      </p>
    </LegalPage>
  );
}
