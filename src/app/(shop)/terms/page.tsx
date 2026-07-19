import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms & Conditions" updated="July 2026">
      <p>
        Welcome to DigiVelo. By creating an account or purchasing any product,
        you agree to these Terms & Conditions. Please read them carefully.
      </p>

      <h2>1. Accounts</h2>
      <p>
        You are responsible for maintaining the confidentiality of your account
        credentials and for all activity under your account. You must provide
        accurate information and are responsible for keeping it up to date.
      </p>

      <h2>2. Digital products</h2>
      <p>
        Products sold on DigiVelo are digital goods delivered instantly to your
        account. Because delivery is immediate and irreversible, all sales are
        final except where our Refund Policy applies.
      </p>

      <h2>3. Wallet & payments</h2>
      <ul>
        <li>Wallet funding is processed by our payment partners and credited on confirmation.</li>
        <li>Purchases are debited directly from your wallet balance.</li>
        <li>You must not attempt chargebacks for legitimately delivered products.</li>
      </ul>

      <h2>4. Acceptable use</h2>
      <p>
        You agree not to misuse the platform, attempt to bypass security
        controls, resell access fraudulently, or use the service for unlawful
        purposes. Violations may result in suspension or a permanent ban.
      </p>

      <h2>5. Limitation of liability</h2>
      <p>
        DigiVelo is provided &quot;as is&quot;. To the maximum extent permitted
        by law, we are not liable for indirect or consequential damages arising
        from use of the platform.
      </p>

      <h2>6. Changes</h2>
      <p>
        We may update these terms from time to time. Continued use of the
        platform after changes constitutes acceptance of the revised terms.
      </p>
    </LegalPage>
  );
}
