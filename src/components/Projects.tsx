import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ExternalLink, Github } from "lucide-react";

const projects = [
  {
    title: "E-Commerce Platform",
    desc: "Full-stack marketplace with real-time inventory, Stripe payments, and admin dashboard.",
    tags: ["React", "Node.js", "PostgreSQL", "Stripe"],
    featured: true,
  },
  {
    title: "AI Chat Application",
    desc: "Real-time chat app with AI-powered responses and natural language processing.",
    tags: ["Next.js", "OpenAI", "WebSocket"],
    featured: false,
  },
  {
    title: "DevOps Dashboard",
    desc: "Monitoring dashboard for CI/CD pipelines with real-time metrics and alerts.",
    tags: ["React", "D3.js", "Docker"],
    featured: false,
  },
  {
    title: "Social Media App",
    desc: "Feature-rich social platform with stories, reels, and real-time messaging.",
    tags: ["React Native", "Firebase", "Redux"],
    featured: false,
  },
];

const Projects = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="projects" className="py-24 relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/5 blur-[150px] rounded-full" />
      <div className="container mx-auto px-6 relative z-10" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-sm font-mono text-primary mb-2">// projects</p>
          <h2 className="font-heading text-4xl font-bold">
            Featured <span className="gradient-text">Work</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          {projects.map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 * i }}
              className={`glass-card group overflow-hidden transition-all duration-300 hover:border-primary/40 ${
                p.featured ? "md:col-span-2" : ""
              }`}
            >
              {/* Color bar */}
              <div className="h-1 w-full bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className={`p-8 ${p.featured ? "md:flex md:items-center md:gap-8" : ""}`}>
                <div className={`${p.featured ? "flex-1" : ""}`}>
                  <h3 className="font-heading text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                    {p.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-5 leading-relaxed">{p.desc}</p>
                  <div className="flex flex-wrap gap-2 mb-5">
                    {p.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs font-mono px-2.5 py-1 rounded-md bg-primary/10 text-primary border border-primary/20"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <a href="#" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors">
                      <Github size={14} /> Code
                    </a>
                    <a href="#" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors">
                      <ExternalLink size={14} /> Live Demo
                    </a>
                  </div>
                </div>
                {p.featured && (
                  <div className="hidden md:block w-80 h-44 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-glass-border/30" />
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;
