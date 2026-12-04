import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What InteractUp collects, why, how long it is kept and your rights under India's Digital Personal Data Protection Act, 2023.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="[Effective date]"
      intro={
        <p>
          This policy explains how [Company legal name] (&ldquo;InteractUp&rdquo;, &ldquo;we&rdquo;) handles personal data when you use this website. We follow the Digital Personal Data Protection Act, 2023 (DPDP Act) and the rules made under it.
        </p>
      }
      sections={[
        {
          id: "what",
          title: "What we collect",
          body: (
            <>
              <p>We only collect what a feature needs:</p>
              <ul>
                <li>Enquiry forms (colleges, partners, coaching): your name, email, organisation and message.</li>
                <li>Event registration: your name, email and, if you choose, your college or workplace.</li>
                <li>Pitch submissions: your name, email, idea name, stage and description.</li>
                <li>Member accounts, when available: your email, a password (stored only as a secure hash by our authentication provider) and profile details you add.</li>
                <li>Speak Booth results, circle quiz answers and streak data for members.</li>
              </ul>
            </>
          ),
        },
        {
          id: "mic",
          title: "Microphone and the Speak Booth",
          body: (
            <>
              <p>
                The Speak Booth and the home page stage can use your microphone, only after you turn it on and your browser asks your permission. Loudness is analysed inside your browser. We do not record, store or upload your audio.
              </p>
              <p>
                If you switch on the optional live transcript, your browser&apos;s built-in speech recognition service converts speech to text. Depending on your browser, that service may send audio to the browser maker (for example Google, for Chrome) under their own privacy terms. The transcript is shown to you and is not sent to us.
              </p>
              <p>As a guest, your scorecards are saved only in your browser&apos;s local storage. You can clear them at any time by clearing site data.</p>
            </>
          ),
        },
        {
          id: "why",
          title: "Why we use it",
          body: (
            <ul>
              <li>To reply to your enquiry or pitch.</li>
              <li>To confirm event registrations and send joining details.</li>
              <li>To run your account, streak and certificates.</li>
              <li>To keep the service secure, for example by limiting repeated form submissions.</li>
            </ul>
          ),
        },
        {
          id: "basis",
          title: "Consent and legal basis",
          body: (
            <p>
              We process your data on the basis of your consent, given when you submit a form or create an account, and for legitimate uses allowed under the DPDP Act. You can withdraw consent at any time by contacting us; this does not affect processing already done.
            </p>
          ),
        },
        {
          id: "sharing",
          title: "Who we share it with",
          body: (
            <>
              <p>We do not sell your data. We use service providers to run the site, who process data on our behalf:</p>
              <ul>
                <li>Vercel, for website hosting.</li>
                <li>Supabase, for the database and member authentication (data stored in the Mumbai region).</li>
              </ul>
              <p>Public certificate pages show only the holder&apos;s name, certificate title and issue date.</p>
            </>
          ),
        },
        {
          id: "retention",
          title: "How long we keep it",
          body: (
            <ul>
              <li>Enquiries and pitches: up to 24 months after our last reply, then deleted.</li>
              <li>Event registrations: up to 12 months after the event.</li>
              <li>Accounts: until you delete your account, then removed within 30 days, except certificate records needed for verification, which you can ask us to remove.</li>
            </ul>
          ),
        },
        {
          id: "rights",
          title: "Your rights",
          body: (
            <>
              <p>Under the DPDP Act you can ask us to:</p>
              <ul>
                <li>Tell you what personal data we hold about you and how it is used.</li>
                <li>Correct, complete or update it.</li>
                <li>Erase it, where it is no longer needed or you withdraw consent.</li>
                <li>Nominate another person to exercise your rights if you are unable to.</li>
              </ul>
              <p>You can also raise a grievance with us, and if it is not resolved, with the Data Protection Board of India.</p>
            </>
          ),
        },
        {
          id: "cookies",
          title: "Cookies and local storage",
          body: (
            <p>
              We use only what the site needs to work: a session cookie when you sign in, and local storage for guest scorecards, your quiz result, your sound on or off choice and whether you&apos;ve seen the intro animation. We do not use advertising or tracking cookies.
            </p>
          ),
        },
        {
          id: "children",
          title: "Children",
          body: (
            <p>
              InteractUp is intended for users aged [Minimum age] and over. If you are under 18, please ask a parent or guardian before submitting any form. We do not knowingly create accounts for children without verifiable parental consent, as the DPDP Act requires.
            </p>
          ),
        },
        {
          id: "security",
          title: "Security",
          body: <p>Data is encrypted in transit. Database access is restricted with row-level security so members can only see their own private records. No system is perfectly secure; we will notify affected users and the Data Protection Board of a personal data breach as required.</p>,
        },
        {
          id: "changes",
          title: "Changes to this policy",
          body: <p>If we change this policy we will update the date at the top. For significant changes, we will tell members by email before they take effect.</p>,
        },
        {
          id: "contact",
          title: "Contact and grievance officer",
          body: (
            <p>
              [Company legal name], [Registered address]. Grievance officer: [Name], [Contact email]. We aim to reply within 30 days.
            </p>
          ),
        },
      ]}
    />
  );
}
