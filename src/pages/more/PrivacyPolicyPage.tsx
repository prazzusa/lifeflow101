import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";

export default function PrivacyPolicyPage() {
  const navigate = useNavigate();

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-safe-top pb-4 flex items-center gap-3"
      >
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-xl bg-[rgba(255,255,255,0.06)] flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="text-xl font-semibold text-foreground">Privacy Policy</h1>
      </motion.header>

      <MobileContent className="px-4 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="prose prose-invert prose-sm max-w-none"
        >
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] p-5 space-y-6">
            <p className="text-xs text-[#8B87A6]">Last Updated: January 13, 2026</p>

            <p className="text-sm text-[#B8B3D6]">
              Welcome to LifeFlow ("we", "our", "us"). Your privacy matters to us. This Privacy Policy explains how we collect, use, store, and protect your information when you use our app and services.
            </p>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">1. Information We Collect</h2>
              
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-foreground">a. Information You Provide</h3>
                <p className="text-sm text-[#B8B3D6]">We may collect:</p>
                <ul className="list-disc list-inside text-sm text-[#B8B3D6] space-y-1 pl-2">
                  <li>Name</li>
                  <li>Email address</li>
                  <li>Login credentials</li>
                  <li>Habits, goals, reminders, reflections</li>
                  <li>Workout, nutrition, weight, and mood entries</li>
                  <li>Messages sent to support</li>
                  <li>Bug reports and feature requests</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-medium text-foreground">b. Automatically Collected Information</h3>
                <p className="text-sm text-[#B8B3D6]">We may collect:</p>
                <ul className="list-disc list-inside text-sm text-[#B8B3D6] space-y-1 pl-2">
                  <li>Device type</li>
                  <li>Operating system</li>
                  <li>App version</li>
                  <li>Anonymous usage data</li>
                  <li>Crash logs</li>
                  <li>Interaction events (non-personal)</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-medium text-foreground">c. Health & Wellness Data</h3>
                <p className="text-sm text-[#B8B3D6]">
                  If you choose to log or connect health-related data (such as fitness activity, calories, weight, or mood), this data is stored securely and used only to provide insights and features inside the app.
                </p>
                <p className="text-sm text-[#6D5DF6] font-medium">We do not sell or share your personal health data.</p>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">2. How We Use Your Data</h2>
              <p className="text-sm text-[#B8B3D6]">We use your data to:</p>
              <ul className="list-disc list-inside text-sm text-[#B8B3D6] space-y-1 pl-2">
                <li>Provide app functionality</li>
                <li>Personalize your experience</li>
                <li>Generate insights and summaries</li>
                <li>Improve our features</li>
                <li>Respond to support requests</li>
                <li>Fix bugs</li>
                <li>Send essential notifications</li>
                <li>Maintain security</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">3. Data Storage & Security</h2>
              <p className="text-sm text-[#B8B3D6]">
                We use secure third-party infrastructure to store your data.
              </p>
              <p className="text-sm text-[#B8B3D6]">We implement:</p>
              <ul className="list-disc list-inside text-sm text-[#B8B3D6] space-y-1 pl-2">
                <li>Encryption</li>
                <li>Secure authentication</li>
                <li>Access controls</li>
                <li>Regular security updates</li>
              </ul>
              <p className="text-sm text-[#8B87A6] italic">
                No system is 100% secure, but we work hard to protect your information.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">4. Sharing Your Information</h2>
              <p className="text-sm text-[#6D5DF6] font-medium">We do not sell your data.</p>
              <p className="text-sm text-[#B8B3D6]">We may share limited data with:</p>
              <ul className="list-disc list-inside text-sm text-[#B8B3D6] space-y-1 pl-2">
                <li>Infrastructure providers (e.g., hosting, analytics)</li>
                <li>Authentication providers (e.g., Google Sign-In)</li>
                <li>Legal authorities (if required by law)</li>
              </ul>
              <p className="text-sm text-[#B8B3D6]">
                All partners must meet strict data protection standards.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">5. Your Rights</h2>
              <p className="text-sm text-[#B8B3D6]">You can:</p>
              <ul className="list-disc list-inside text-sm text-[#B8B3D6] space-y-1 pl-2">
                <li>View your data</li>
                <li>Edit your data</li>
                <li>Delete your data</li>
                <li>Export your data</li>
                <li>Close your account</li>
              </ul>
              <p className="text-sm text-[#B8B3D6]">
                You may request deletion by contacting us at:{" "}
                <a href="mailto:messtomaster.app@gmail.com" className="text-[#6D5DF6] underline">
                  messtomaster.app@gmail.com
                </a>
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">6. Cookies & Tracking</h2>
              <p className="text-sm text-[#B8B3D6]">We may use basic cookies or local storage for:</p>
              <ul className="list-disc list-inside text-sm text-[#B8B3D6] space-y-1 pl-2">
                <li>Authentication</li>
                <li>Preferences</li>
                <li>Session management</li>
              </ul>
              <p className="text-sm text-[#B8B3D6]">We do not use invasive tracking.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">7. Children's Privacy</h2>
              <p className="text-sm text-[#B8B3D6]">
                LifeFlow is not intended for children under 13. We do not knowingly collect data from children.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">8. Changes to This Policy</h2>
              <p className="text-sm text-[#B8B3D6]">
                We may update this Privacy Policy. If we do, we'll notify you inside the app or by email.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">9. Contact</h2>
              <p className="text-sm text-[#B8B3D6]">If you have questions about privacy:</p>
              <p className="text-sm text-[#B8B3D6]">
                Email:{" "}
                <a href="mailto:messtomaster.app@gmail.com" className="text-[#6D5DF6] underline">
                  messtomaster.app@gmail.com
                </a>
              </p>
            </section>
          </div>
        </motion.div>
      </MobileContent>
    </MobileLayout>
  );
}
