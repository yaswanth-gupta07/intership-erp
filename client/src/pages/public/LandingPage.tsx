import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { ArrowRight, GraduationCap, ShieldCheck, Layers, Users, BookOpen, CreditCard, Bell } from 'lucide-react';

const modules = [
  'Admissions',
  'Academics',
  'Attendance',
  'Examinations',
  'Fees',
  'Library',
  'Hostel',
  'Transport',
  'Timetable',
  'Notices',
];

const features = [
  { icon: Layers, title: 'One connected system', text: 'Enrollment, academics, and campus operations stay aligned in a single record system.' },
  { icon: ShieldCheck, title: 'Role-aware by design', text: 'Clear workspaces and permissions for super admins, administrators, faculty, and students.' },
  { icon: Users, title: 'Built for people', text: 'Focused workflows for the work academic teams actually do every day.' },
  { icon: BookOpen, title: 'Complete academics', text: 'Courses, subjects, timetable conflict checks, exams, SGPA/CGPA, and assignments.' },
  { icon: CreditCard, title: 'Fees & campus ops', text: 'Fee structures, payments, library issue/return, hostel allocation, and transport routes.' },
  { icon: Bell, title: 'Live communication', text: 'Notices and notifications delivered in real time with Socket.IO.' },
];

export default function LandingPage() {
  return (
    <>
      <header className="landing-nav">
        <NavLink className="brand" to="/">
          <GraduationCap /> Edu Manage Pro
        </NavLink>
        <nav>
          <a href="#features">Features</a>
          <a href="#modules">Modules</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
          <NavLink to="/login">Login</NavLink>
          <a className="btn" href="#contact">
            Request demo
          </a>
        </nav>
      </header>

      <main className="landing">
        <motion.section className="hero" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <span className="eyebrow">Academic operations, refined</span>
          <h1>Edu Manage Pro</h1>
          <p>The calm operating system for modern schools and colleges — administration, teaching, and student services in one dependable workspace.</p>
          <div>
            <a className="btn" href="#contact">
              Request demo <ArrowRight size={16} />
            </a>
            <NavLink className="text-link" to="/login">
              Sign in
            </NavLink>
          </div>
        </motion.section>

        <section id="features" className="feature-grid">
          {features.map(({ icon: Icon, title, text }) => (
            <motion.article key={title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <Icon />
              <h2>{title}</h2>
              <p>{text}</p>
            </motion.article>
          ))}
        </section>

        <section id="modules" className="statement">
          <span className="eyebrow">Built for the full campus</span>
          <h2>Every module. One source of truth.</h2>
          <p>From admission to graduation — students, faculty, exams, fees, and campus services stay connected.</p>
          <div className="module-list">
            {modules.map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
        </section>

        <section className="mock-screen" aria-label="Product preview">
          <aside>
            Edu Manage Pro
            <br />
            <small>
              Overview
              <br />
              Students
              <br />
              Academics
            </small>
          </aside>
          <div>
            <span>Institution overview</span>
            <div className="mock-bars">
              <i />
              <i />
              <i />
            </div>
          </div>
        </section>

        <section className="statement">
          <span className="eyebrow">Why institutions choose us</span>
          <h2>Less administrative noise. More time for learning.</h2>
          <p>Reliable records, focused workflows, and the confidence to make decisions from live information.</p>
        </section>

        <section className="feature-grid">
          <article>
            <strong>99.9%</strong>
            <p>Designed for reliable campus access</p>
          </article>
          <article>
            <strong>4</strong>
            <p>Role-specific portals with RBAC</p>
          </article>
          <article>
            <strong>1</strong>
            <p>Unified system of academic record</p>
          </article>
        </section>

        <section className="testimonial">
          <blockquote>"Our teams finally share one clear view of academic operations."</blockquote>
          <p>Academic operations leader</p>
        </section>

        <section id="pricing" className="pricing">
          <h2>Designed to scale with your institution</h2>
          <p>Talk with our team for an implementation tailored to your campus size and processes.</p>
          <a className="btn" href="mailto:hello@edumanage.pro?subject=Pricing%20enquiry">
            Talk to sales
          </a>
        </section>

        <section id="faq" className="faq">
          <h2>Questions, answered</h2>
          <details>
            <summary>Can we migrate our current data?</summary>
            <p>Yes. Import students via CSV and create departments, courses, and faculty through the admin workspace.</p>
          </details>
          <details>
            <summary>Who can access the platform?</summary>
            <p>Super admins, administrators, faculty, and students each get a role-specific portal with backend authorization.</p>
          </details>
          <details>
            <summary>Is this connected to a real database?</summary>
            <p>Yes. Every CRUD action persists in MongoDB through authenticated REST APIs — no demo mock data.</p>
          </details>
        </section>

        <section id="contact" className="contact">
          <h2>Ready to simplify your campus?</h2>
          <p className="muted">Tell us about your institution and we will schedule a walkthrough.</p>
          <a className="btn" href="mailto:hello@edumanage.pro?subject=Request%20a%20demo">
            Request a demo
          </a>
        </section>
      </main>

      <footer>© {new Date().getFullYear()} Edu Manage Pro · Academic ERP</footer>
    </>
  );
}
