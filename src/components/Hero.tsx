import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import heroAvatar from "@/assets/hero-avatar.png";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Grid bg */}
      <div className="absolute inset-0 grid-bg opacity-30" />
      {/* Gradient orbs */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-primary/10 blur-[120px] animate-pulse-glow" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full bg-accent/10 blur-[120px] animate-pulse-glow" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="flex items-center gap-2 mb-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-mono text-primary">
                <Sparkles size={12} />
                Available for hire
              </span>
            </div>

            <h1 className="font-heading text-5xl md:text-7xl font-bold leading-[1.1] mb-6">
              Building{" "}
              <span className="gradient-text neon-text">Digital</span>
              <br />
              Experiences
            </h1>

            <p className="text-lg text-muted-foreground max-w-lg mb-8 leading-relaxed">
              Full-stack developer crafting performant, beautiful web applications with modern technologies. Turning complex ideas into elegant solutions.
            </p>

            <div className="flex flex-wrap gap-4">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all hover:brightness-110 neon-glow"
              >
                View Projects
                <ArrowRight size={16} />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-lg border border-glass-border bg-glass/40 px-6 py-3 text-sm font-semibold text-foreground backdrop-blur-sm transition-all hover:bg-glass/60"
              >
                Hire Me
              </a>
            </div>

            <div className="flex items-center gap-8 mt-12">
              {[
                { num: "50+", label: "Projects" },
                { num: "3+", label: "Years Exp" },
                { num: "30+", label: "Clients" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="font-heading text-2xl font-bold gradient-text">{s.num}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="hidden lg:flex justify-center"
          >
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 blur-[80px]" />
              <img
                src={heroAvatar}
                alt="Developer avatar"
                className="relative w-[420px] h-[420px] object-contain animate-float"
              />
              {/* Floating badges */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-10 -left-4 glass-card px-3 py-2 text-xs font-mono text-primary neon-glow"
              >
                React.js
              </motion.div>
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-20 -right-4 glass-card px-3 py-2 text-xs font-mono text-accent neon-glow-purple"
              >
                TypeScript
              </motion.div>
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-1/2 -right-10 glass-card px-3 py-2 text-xs font-mono text-neon-cyan"
              >
                Node.js
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
