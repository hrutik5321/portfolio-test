import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Download, FileText } from "lucide-react";

const Resume = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="resume" className="py-24 relative">
      <div className="absolute inset-0 grid-bg opacity-20" />
      <div className="container mx-auto px-6 relative z-10" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-sm font-mono text-primary mb-2">// resume</p>
          <h2 className="font-heading text-4xl font-bold">
            My <span className="gradient-text">Resume</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-lg mx-auto glass-card p-10 text-center neon-glow"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <FileText size={28} className="text-primary" />
          </div>
          <h3 className="font-heading text-xl font-bold mb-2">John Doe</h3>
          <p className="text-sm text-muted-foreground mb-6">
            Full-Stack Developer &bull; 3+ Years Experience
          </p>
          <div className="glass-card p-6 mb-6 text-left">
            <p className="text-xs font-mono text-muted-foreground leading-relaxed">
              <span className="text-primary">const</span> resume = &#123;<br />
              &nbsp;&nbsp;skills: [<span className="text-neon-cyan">"React"</span>, <span className="text-neon-cyan">"Node.js"</span>, <span className="text-neon-cyan">"TypeScript"</span>],<br />
              &nbsp;&nbsp;passion: <span className="text-neon-cyan">"Building great UX"</span>,<br />
              &nbsp;&nbsp;status: <span className="text-neon-cyan">"Open to opportunities"</span><br />
              &#125;;
            </p>
          </div>
          <a
            href="#"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all hover:brightness-110 neon-glow"
          >
            <Download size={16} />
            Download Resume
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default Resume;
