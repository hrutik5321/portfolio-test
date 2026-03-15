import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const skills = [
  { name: "React", level: 95, color: "from-primary to-neon-cyan" },
  { name: "TypeScript", level: 90, color: "from-primary to-neon-cyan" },
  { name: "Node.js", level: 85, color: "from-neon-purple to-primary" },
  { name: "Python", level: 80, color: "from-neon-purple to-primary" },
  { name: "PostgreSQL", level: 85, color: "from-primary to-neon-cyan" },
  { name: "Docker", level: 75, color: "from-neon-purple to-primary" },
  { name: "Figma", level: 70, color: "from-primary to-neon-cyan" },
  { name: "AWS", level: 75, color: "from-neon-purple to-primary" },
];

const CircularProgress = ({ level, name, color, delay }: { level: number; name: string; color: string; delay: number }) => {
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (level / 100) * circumference;
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={inView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.5, delay }}
      className="glass-card p-6 flex flex-col items-center gap-3 group hover:border-primary/30 transition-all"
    >
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="hsl(var(--border))" strokeWidth="6" />
          <motion.circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            className={`stroke-primary`}
            style={{
              strokeDasharray: circumference,
            }}
            initial={{ strokeDashoffset: circumference }}
            animate={inView ? { strokeDashoffset: offset } : { strokeDashoffset: circumference }}
            transition={{ duration: 1.2, delay: delay + 0.2, ease: "easeOut" }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-heading font-bold">
          {level}%
        </span>
      </div>
      <span className="text-xs font-mono text-muted-foreground group-hover:text-primary transition-colors">
        {name}
      </span>
    </motion.div>
  );
};

const Skills = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="skills" className="py-24 relative">
      <div className="container mx-auto px-6" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-sm font-mono text-primary mb-2">// skills</p>
          <h2 className="font-heading text-4xl font-bold">
            Tech <span className="gradient-text">Stack</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {skills.map((skill, i) => (
            <CircularProgress
              key={skill.name}
              level={skill.level}
              name={skill.name}
              color={skill.color}
              delay={i * 0.08}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
