import { useEffect, useState } from "react";
import { ArrowRight, Swords, Terminal, Zap, Radar, Cpu } from "lucide-react";
import { motion, useAnimation } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { PROGRAM_TOTAL_DAYS } from "@/data/programStatus";
import { staggerContainer, staggerItem, tapScale } from "@/lib/animations";

const LandingHero = () => {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const controls = useAnimation();

  useEffect(() => {
    setVisible(true);
    controls.start("visible");
  }, [controls]);

  const scrollToSection = () => {
    const el = document.getElementById("career-paths");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Real numbers, not decoration. The previous four tiles read SYSTEM ONLINE,
  // AI CORE ACTIVE, THREAT LEVEL GUIDED, NETWORK SECURE - none of which is a
  // state this product has or reports.
  const statusItems: { label: string; value: string; color: string; dot: string; sub?: string }[] = [
    { label: "PROGRAM", value: `${PROGRAM_TOTAL_DAYS} DAYS`, color: "text-emerald-400", dot: "bg-emerald-400" },
    { label: "BUILT TODAY", value: "DAY 1 AND DAY 2", color: "text-cyan-400", dot: "bg-cyan-400" },
    { label: "ACCOUNT", value: "NOT NEEDED", color: "text-emerald-400", dot: "bg-emerald-400" },
    { label: "PORT CHECK", value: "23 PORTS", sub: "Real TCP results, sign in required", color: "text-amber-400", dot: "bg-amber-400" },
  ];

  return (
    <section
      className="relative min-h-screen bg-[#050508] overflow-hidden flex items-center"
      style={{ contain: "layout style" }}
    >
      {/* Premium cyber grid — denser, with perspective mask */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {/* Primary grid layer */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(34, 211, 238, 0.12) 1px, transparent 1px),
              linear-gradient(90deg, rgba(34, 211, 238, 0.12) 1px, transparent 1px)
            `,
            backgroundSize: "24px 24px",
            maskImage: "radial-gradient(ellipse at 50% 30%, black 35%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 30%, black 35%, transparent 72%)",
          }}
        />
        {/* Secondary dot matrix overlay */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `radial-gradient(rgba(52, 211, 153, 0.15) 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(ellipse at 50% 50%, black 30%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, black 30%, transparent 70%)",
          }}
        />
      </div>

      {/* CRT scanline overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.025]"
        aria-hidden="true"
        style={{
          background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(34, 211, 238, 0.04) 2px, rgba(34, 211, 238, 0.04) 4px)",
          backgroundSize: "100% 4px",
          animation: "crt-scan 6s linear infinite",
        }}
      />

      {/* Ambient glows — enhanced with more layers */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-[15%] -left-[8%] w-[55%] aspect-square rounded-full opacity-[0.12] blur-[120px]"
          style={{ background: "radial-gradient(circle, rgba(34, 211, 238, 0.35), transparent 70%)" }}
        />
        <div className="absolute -bottom-[15%] -right-[8%] w-[45%] aspect-square rounded-full opacity-[0.08] blur-[100px]"
          style={{ background: "radial-gradient(circle, rgba(52, 211, 153, 0.25), transparent 70%)" }}
        />
        <div className="absolute top-[35%] right-[20%] w-[12%] aspect-square rounded-full opacity-[0.04] blur-[80px]"
          style={{ background: "radial-gradient(circle, rgba(167, 139, 250, 0.3), transparent 70%)" }}
        />
      </div>

      {/* CRT scan line sweep */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.012]"
        style={{
          background: "linear-gradient(180deg, transparent 0%, rgba(34, 211, 238, 0.12) 50%, transparent 100%)",
          backgroundSize: "100% 3px",
          animation: "scan-line 4s linear infinite",
        }}
      />

      <div className={`relative z-10 w-full px-4 py-16 md:py-20 transition-all duration-1000 ${visible ? "opacity-100" : "opacity-0"}`}>
        <div className="mx-auto max-w-6xl">
          <motion.div
            className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-start"
            variants={staggerContainer}
            initial="hidden"
            animate={controls}
          >
            {/* LEFT COLUMN — Main Content */}
            <div className="space-y-6">
              {/* Live badge with ping */}
              <motion.div variants={staggerItem} className="inline-flex items-center gap-2.5 rounded-full border border-emerald-400/25 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 px-4 py-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
                </span>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300">
                  Free to read - no account needed
                </span>
              </motion.div>

              {/* Headline with cyber presence */}
              <motion.h1
                variants={staggerItem}
                className="text-4xl font-extrabold tracking-[-0.03em] text-slate-100 md:text-5xl lg:text-6xl leading-[1.1]"
              >
                Enter the{" "}
                <span className="bg-gradient-to-r from-cyan-400 via-emerald-400 to-cyan-300 bg-clip-text text-transparent">
                  Cyber Operations
                </span>
                <br />
                Academy
              </motion.h1>

              <motion.p variants={staggerItem} className="text-base leading-relaxed text-slate-400 max-w-xl md:text-lg">
                Written courses and a 60-day program with every day listed. All 60 days have a title, objective,
                difficulty and focus. Day 1 and Day 2 have completable tasks; the rest are being written. Read it
                all before you sign up for anything.
              </motion.p>

              {/* CTA buttons */}
              <motion.div variants={staggerItem} className="flex flex-col gap-3 sm:flex-row pt-2">
                <motion.button
                  type="button"
                  onClick={() => navigate("/labs/demo-nmap")}
                  className="group relative inline-flex min-h-[52px] min-w-[200px] items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-7 py-3 text-sm font-bold uppercase tracking-[0.16em] text-white shadow-lg shadow-emerald-500/20 transition-all duration-300 active:scale-[0.98] overflow-hidden"
                  whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(52, 211, 153, 0.4)" }}
                  whileTap={tapScale}
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <Terminal className="h-4 w-4 transition-transform group-hover:rotate-12" />
                  Deploy Free Mission
                  <ArrowRight className="h-4 w-4 transition-all group-hover:translate-x-1" />
                </motion.button>
                <motion.button
                  type="button"
                  onClick={scrollToSection}
                  className="group inline-flex min-h-[52px] min-w-[180px] items-center justify-center gap-2.5 rounded-xl border border-slate-700/60 bg-slate-900/40 px-7 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-slate-300 transition-all duration-300 active:scale-[0.98]"
                  whileHover={{ scale: 1.02, borderColor: "rgba(34, 211, 238, 0.5)", boxShadow: "0 0 20px rgba(34, 211, 238, 0.08)" }}
                  whileTap={tapScale}
                >
                  <Radar className="h-4 w-4" />
                  Career Paths
                </motion.button>
              </motion.div>

              {/* Value props row */}
              <motion.div variants={staggerItem} className="flex flex-wrap gap-x-8 gap-y-3 pt-2">
                {[
                  { icon: Swords, label: `${PROGRAM_TOTAL_DAYS}-day program`, sub: "Day 1 and Day 2 are completable today" },
                  { icon: Cpu, label: "Written courses", sub: "Open to read, no account" },
                  { icon: Zap, label: "No signup wall", sub: "Read the lot before you join" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/40 bg-slate-800/30 text-emerald-400">
                      <item.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200">{item.label}</p>
                      <p className="text-[11px] text-slate-500">{item.sub}</p>
                    </div>
                  </div>
                ))}
              </motion.div>

              <motion.p variants={staggerItem} className="max-w-xl text-xs leading-relaxed text-slate-400">
                There is a real port check: enter a host you own and we try 23 common ports from our server, then show which are open, filtered or closed.
              </motion.p>
            </div>

            {/* RIGHT COLUMN — Terminal + System Status */}
            <motion.div variants={staggerItem} className="space-y-4">
              {/* Terminal Window */}
              <div className="rounded-xl border border-slate-800/60 bg-[#050508]/90 backdrop-blur-sm overflow-hidden shadow-[0_0_30px_rgba(34,211,238,0.04)]">
                {/* Terminal header */}
                <div className="flex items-center gap-1.5 border-b border-slate-800/60 px-4 py-2.5 bg-slate-900/50">
                  <div className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
                  </div>
                  <span className="ml-2 font-mono text-[10px] text-slate-500 tracking-wider">
                    email-headers tool — real output, sample header
                  </span>
                </div>

                {/* Real output from the email-headers tool, pasted from a live run.
                    The previous version was an input box labelled "demo, type help" that
                    invited a click and answered nothing a visitor needed. */}
                <div className="p-4 font-mono text-[11px] leading-relaxed text-slate-300">
                  <div className="text-slate-500">POST /api/tools/email-headers — pasted header block</div>
                  <div className="mt-2 text-cyan-300">hops 2 · delay -7s · total transit: unknown</div>
                  <div className="mt-3 text-amber-300">
                    hops_out_of_order — At least one hop is stamped earlier than the hop before it, so the
                    Received headers are out of order or one was added by something other than a mail server.
                    The transit time is not reported for this message.
                  </div>
                  <div className="mt-3 text-slate-400">
                    no_authentication_results — No Authentication-Results header is present, so this block
                    carries no SPF, DKIM or DMARC verdict to read.
                  </div>
                  <div className="mt-3 text-slate-500">
                    These are facts read from the headers you pasted. None of them proves who sent the message.
                  </div>
                </div>
              </div>

              {/* System Status Grid */}
              <div className="grid grid-cols-2 gap-2">
                {statusItems.map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-lg border border-slate-800/50 bg-slate-900/40 px-3 py-2.5${item.sub ? " col-span-2" : ""}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`h-1.5 w-1.5 rounded-full ${item.dot} shadow-[0_0_6px_rgba(52,211,153,0.5)] animate-pulse`} />
                      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">
                        {item.label}
                      </span>
                    </div>
                    <p className={`mt-1 text-xs font-bold font-mono ${item.color}`}>
                      {item.value}
                    </p>
                    {item.sub ? (
                      <p className="mt-0.5 font-mono text-[9px] text-slate-500">{item.sub}</p>
                    ) : null}
                  </div>
                ))}
              </div>

              {/* Quick stat row */}
              <div className="flex gap-2">
                <div className="flex-1 rounded-lg border border-slate-800/30 bg-slate-900/20 px-3 py-2">
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">Day 1</p>
                  <p className="text-sm font-bold text-cyan-300">Open to read</p>
                </div>
                <div className="flex-1 rounded-lg border border-slate-800/30 bg-slate-900/20 px-3 py-2">
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">To start</p>
                  <p className="text-sm font-bold text-emerald-300">No account</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default LandingHero;
