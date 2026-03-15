import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { Briefcase, GraduationCap } from "lucide-react";

const timeline = [
  { year: "2024", title: "Senior Full-Stack Developer", org: "Tech Corp", icon: Briefcase },
  { year: "2023", title: "Frontend Lead", org: "StartupXYZ", icon: Briefcase },
  { year: "2022", title: "Full-Stack Developer", org: "Digital Agency", icon: Briefcase },
  { year: "2021", title: "CS Degree", org: "University", icon: GraduationCap },
];

const About = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="about" className="py-24 relative">
      <div className="container mx-auto px-6" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-sm font-mono text-primary mb-2">// about me</p>
          <h2 className="font-heading text-4xl font-bold">
            Get to <span className="gradient-text">Know Me</span>
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Bio card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass-card p-8"
          >
            <div className="flex items-start gap-6 mb-6">
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-2xl font-bold text-primary-foreground font-heading shrink-0">
                JD
              </div>
              <div>
                <h3 className="font-heading text-xl font-bold mb-1">John Doe</h3>
                <p className="text-sm text-primary font-mono">Full-Stack Developer</p>
              </div>
            </div>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Passionate developer with 3+ years of experience building scalable web applications. I specialize in React, Node.js, and cloud architectures. I love turning complex problems into simple, beautiful solutions.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              When I'm not coding, you'll find me exploring new technologies, contributing to open-source, or sharing knowledge through technical writing.
            </p>
          </motion.div>

          {/* Timeline */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="space-y-6"
          >
            {timeline.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
                className="glass-card p-5 flex items-center gap-5 group hover:border-primary/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary/20 transition-colors shrink-0">
                  <item.icon size={18} />
                </div>
                <div className="flex-1">
                  <h4 className="font-heading font-semibold text-sm">{item.title}</h4>
                  <p className="text-xs text-muted-foreground">{item.org}</p>
                </div>
                <span className="text-xs font-mono text-primary">{item.year}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default About;
