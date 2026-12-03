import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "The rules for using the InteractUp website, its Speak Booth, events, certificates and community features.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms and Conditions"
      updated="[Effective date]"
      intro={<p>These terms apply when you use this website and its features. By using the site you agree to them. If you don&apos;t agree, please don&apos;t use the site.</p>}
      sections={[
        { id: "who", title: "Who we are", body: <p>This site is operated by [Company legal name] (&ldquo;InteractUp&rdquo;), [Registered address].</p> },
        {
          id: "use",
          title: "Using the site",
          body: (
            <ul>
              <li>Most features are free and can be used without an account.</li>
              <li>You must give accurate details in forms and registrations.</li>
              <li>You are responsible for keeping your account password private.</li>
            </ul>
          ),
        },
        {
          id: "conduct",
          title: "Acceptable use",
          body: (
            <>
              <p>InteractUp is a supportive space. You agree not to:</p>
              <ul>
                <li>Harass, mock or discriminate against other members, in person or online.</li>
                <li>Submit false information, spam or automated submissions.</li>
                <li>Try to access other people&apos;s data or interfere with the site&apos;s security.</li>
                <li>Misrepresent a certificate or alter its details.</li>
              </ul>
              <p>We may remove content or suspend access if these rules are broken.</p>
            </>
          ),
        },
        {
          id: "booth",
          title: "Speak Booth scores",
          body: <p>Scorecards are automated practice guides calculated in your browser. They are not a professional assessment of your speaking ability and should not be presented as one.</p>,
        },
        {
          id: "certs",
          title: "Certificates",
          body: <p>Streak certificates confirm consistent participation over a period of days. They do not certify skill level. We may revoke a certificate obtained by misuse of the site.</p>,
        },
        {
          id: "events",
          title: "Events",
          body: <p>Registering does not guarantee a place where capacity is limited. Event details can change; we will tell registered attendees by email. Follow the venue&apos;s rules when attending in person.</p>,
        },
        {
          id: "content",
          title: "Your content and pitches",
          body: <p>You keep ownership of anything you submit, including pitch ideas. You give us permission to store and show it to the reviewers or teams needed to respond. Do not submit confidential information you are not willing to share with community reviewers.</p>,
        },
        { id: "ip", title: "Intellectual property", body: <p>The InteractUp name, logo, site design and content belong to InteractUp or its licensors. You may share links and your own certificates freely.</p> },
        {
          id: "liability",
          title: "Disclaimers and limitation of liability",
          body: <p>The site is provided as is. To the extent permitted by law, InteractUp is not liable for indirect or consequential loss arising from use of the site. Nothing in these terms limits liability that cannot be limited under Indian law.</p>,
        },
        { id: "termination", title: "Ending your use", body: <p>You can stop using the site or delete your account at any time. We may suspend accounts that break these terms.</p> },
        { id: "law", title: "Governing law", body: <p>These terms are governed by the laws of India. Disputes are subject to the courts of [Governing jurisdiction].</p> },
        { id: "contact", title: "Contact", body: <p>Questions about these terms: [Contact email].</p> },
      ]}
    />
  );
}
