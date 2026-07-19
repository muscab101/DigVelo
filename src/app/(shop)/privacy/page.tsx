import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="July 2026">
      <p>
        Your privacy matters. This policy explains what data we collect, how we
        use it, and the choices you have.
      </p>

      <h2>1. Data we collect</h2>
      <ul>
        <li>Account details: your name and email address.</li>
        <li>Transaction data: wallet funding, purchases, and order history.</li>
        <li>Technical data: IP address and device information for security.</li>
      </ul>

      <h2>2. How we use your data</h2>
      <p>
        We use your data to operate your account, process payments, deliver
        products, provide support, and protect the platform against fraud and
        abuse.
      </p>

      <h2>3. Data protection</h2>
      <p>
        All database access is governed by Row-Level Security, sensitive
        operations run server-side, and payment details are handled by our PCI-
        compliant payment partners — we never store your card information.
      </p>

      <h2>4. Sharing</h2>
      <p>
        We do not sell your personal data. We share data only with the service
        providers necessary to run DigiVelo (such as our payment gateway), under
        appropriate safeguards.
      </p>

      <h2>5. Your rights</h2>
      <p>
        You may access, correct, or request deletion of your personal data by
        contacting us. Some data may be retained where required for legal or
        fraud-prevention purposes.
      </p>
    </LegalPage>
  );
}
