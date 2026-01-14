import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";

export default function TermsOfServicePage() {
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
        <h1 className="text-xl font-semibold text-foreground">Terms of Service</h1>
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
              By using GOALS360, you agree to these Terms.
            </p>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">1. Purpose of the App</h2>
              <p className="text-sm text-[#B8B3D6]">
                GOALS360 is a self-improvement and wellness app designed to help you track habits, goals, fitness, nutrition, reflections, and reminders.
              </p>
              <p className="text-sm text-[#6D5DF6] font-medium">It is not a medical or financial service.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">2. Eligibility</h2>
              <p className="text-sm text-[#B8B3D6]">
                You must be at least 13 years old to use this app.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">3. Your Account</h2>
              <p className="text-sm text-[#B8B3D6]">You are responsible for:</p>
              <ul className="list-disc list-inside text-sm text-[#B8B3D6] space-y-1 pl-2">
                <li>Keeping your login secure</li>
                <li>All activity under your account</li>
                <li>Providing accurate information</li>
              </ul>
              <p className="text-sm text-[#8B87A6] italic">
                We are not responsible for losses caused by unauthorized access due to weak passwords or sharing credentials.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">4. Acceptable Use</h2>
              <p className="text-sm text-[#B8B3D6]">You agree not to:</p>
              <ul className="list-disc list-inside text-sm text-[#B8B3D6] space-y-1 pl-2">
                <li>Abuse the system</li>
                <li>Attempt hacking or exploitation</li>
                <li>Upload harmful content</li>
                <li>Harass other users</li>
                <li>Reverse-engineer the app</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">5. Health Disclaimer</h2>
              <p className="text-sm text-[#6D5DF6] font-medium">GOALS360 is not a medical app.</p>
              <p className="text-sm text-[#B8B3D6]">Nothing in the app is medical advice.</p>
              <p className="text-sm text-[#B8B3D6]">
                Always consult a professional before making health, nutrition, or fitness decisions.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">6. Data & Content Ownership</h2>
              <p className="text-sm text-[#B8B3D6]">You own your content.</p>
              <p className="text-sm text-[#B8B3D6]">
                By using GOALS360, you grant us permission to store, process, and analyze your data only for providing app features.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">7. Availability</h2>
              <p className="text-sm text-[#B8B3D6]">
                We aim for high uptime but do not guarantee uninterrupted service.
              </p>
              <p className="text-sm text-[#B8B3D6]">
                Features may change, evolve, or be removed.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">8. Termination</h2>
              <p className="text-sm text-[#B8B3D6]">
                We may suspend or terminate accounts that violate these terms.
              </p>
              <p className="text-sm text-[#B8B3D6]">You may delete your account at any time.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">9. Limitation of Liability</h2>
              <p className="text-sm text-[#B8B3D6]">GOALS360 is provided "as-is."</p>
              <p className="text-sm text-[#B8B3D6]">We are not responsible for:</p>
              <ul className="list-disc list-inside text-sm text-[#B8B3D6] space-y-1 pl-2">
                <li>Lost data</li>
                <li>Missed reminders</li>
                <li>Health outcomes</li>
                <li>Financial decisions</li>
                <li>Personal consequences</li>
              </ul>
              <p className="text-sm text-[#8B87A6] italic">Use the app at your own discretion.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">10. Changes to Terms</h2>
              <p className="text-sm text-[#B8B3D6]">
                We may update these terms. Continued use means you accept the changes.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">11. Contact</h2>
              <p className="text-sm text-[#B8B3D6]">Questions?</p>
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
