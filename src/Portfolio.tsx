import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Building,
  Code2,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  Moon,
  Palette,
  Phone,
  Send,
  Sparkles,
  Sun,
  Trees,
  X,
} from 'lucide-react'
import './Portfolio.css'

type ThemeMode = 'midnight' | 'daylight' | 'forest'
type AccentTone = 'coral' | 'emerald' | 'lime' | 'cyan'

type Project = {
  number: string
  name: string
  category: string
  description: string
  highlights: string[]
  stack: string[]
  image?: string
}

const THEME_STORAGE_KEY = 'debisa-portfolio-theme'
const ACCENT_STORAGE_KEY = 'debisa-portfolio-accent'

const themeOptions: { id: ThemeMode; label: string; bgHex: string }[] = [
  { id: 'midnight', label: 'Midnight', bgHex: '#0b0f17' },
  { id: 'daylight', label: 'Daylight', bgHex: '#f6f4ee' },
  { id: 'forest', label: 'Forest', bgHex: '#091310' },
]

const accentOptions: { id: AccentTone; label: string; swatch: string }[] = [
  { id: 'coral', label: 'Coral', swatch: '#f16a4d' },
  { id: 'emerald', label: 'Emerald', swatch: '#34d399' },
  { id: 'lime', label: 'Lime', swatch: '#d6f46a' },
  { id: 'cyan', label: 'Cyan', swatch: '#38bdf8' },
]

const projects: Project[] = [
  {
    number: '01',
    name: 'Web-Based Job Portal System',
    category: 'Full-stack web app',
    description:
      'A recruitment platform connecting job seekers, employers, and administrators with online examinations, CV handling, and role-based access.',
    highlights: [
      'Role-based dashboards for candidates, employers, and system administrators',
      'Timed online assessment module with automatic scoring and candidate ranking',
      'Structured CV submission, search, and applicant tracking workflow',
    ],
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS'],
    image: 'https://portfolio-virid-alpha-pc5rx3nubp.vercel.app/images/project_job_portal.png',
  },
  {
    number: '02',
    name: 'Odoo ERP Enterprise Solution',
    category: 'Enterprise ERP',
    description:
      'A customized business system integrating sales, inventory, accounting, CRM, and human resource management.',
    highlights: [
      'Custom Python models, XML views, and automated business workflows',
      'Unified pipeline connecting CRM leads, sales orders, stock moves, and invoicing',
      'Role permissions and reporting tailored to operational teams',
    ],
    stack: ['Odoo', 'Python', 'PostgreSQL', 'XML'],
    image: 'https://portfolio-virid-alpha-pc5rx3nubp.vercel.app/images/project_odoo_erp.jpg',
  },
  {
    number: '03',
    name: 'AgriLink Ethiopia',
    category: 'AgriTech & web',
    description:
      'A digital agricultural marketplace and live market-price intelligence platform connecting Ethiopian farmers, regional buyers, and logistics services.',
    highlights: [
      'Real-time commodity pricing and regional agricultural marketplace listings',
      'Integrated transport/logistics coordination and local payment tracking (Telebirr & major banks)',
      'Full-stack REST API architecture backed by an optimized PostgreSQL database',
    ],
    stack: ['React.js', 'Node.js', 'Express.js', 'PostgreSQL', 'REST APIs'],
    image: 'https://portfolio-virid-alpha-pc5rx3nubp.vercel.app/images/project_agrilink_ethiopia.png',
  },
  {
    number: '04',
    name: 'DEBISAN Pharmacy Finder',
    category: 'Mobile & web',
    description:
      'A pharmacy finder application helping patients and communities locate nearby pharmacies and check medicine availability quickly.',
    highlights: [
      'Cross-platform mobile interface built with Flutter for fast lookup on the go',
      'Structured pharmacy directory and medicine search backed by REST APIs',
      'Designed around practical healthcare accessibility for local communities',
    ],
    stack: ['Flutter', 'REST APIs', 'Node.js', 'PostgreSQL'],
  },
]

const skills = [
  { group: 'Frontend & Mobile', items: ['JavaScript', 'TypeScript', 'React.js', 'Flutter', 'Vite', 'Tailwind CSS', 'Responsive UI'] },
  { group: 'Backend', items: ['Node.js', 'Express.js', 'REST APIs', 'Multi-role Auth & RBAC', 'Python'] },
  { group: 'Data & ERP', items: ['MongoDB', 'PostgreSQL', 'Odoo ERP', 'XML'] },
  { group: 'Engineering', items: ['MERN Stack', 'Git', 'GitHub', 'System design'] },
]

const aboutHighlights = [
  { value: '3.75 / 4.00', label: 'BSc SE CGPA · Dambi Dollo University' },
  { value: 'Lecturer', label: 'Software Engineering Dept.' },
  { value: 'MERN & Odoo', label: 'Full-Stack & Custom ERP' },
  { value: 'Flutter & APIs', label: 'Mobile, Web & RBAC Systems' },
]

const workflowStages = ['Research', 'Design', 'Development', 'Testing', 'Deployment']

const showcasePhotos = [
  {
    id: 'mission',
    label: '01 · Mission',
    src: '/logo-debisa.jpg',
    alt: 'Debisa Daricha Daba standing beside Code Solve Innovate Repeat and Mission Complete boards',
    title: 'Debisa Daricha Daba',
    subtitle: 'Turning Ideas Into Impact Through Code',
    position: 'center 18%',
  },
  {
    id: 'academic',
    label: '02 · Academic',
    src: '/debisa-portrait.jpg',
    alt: 'Debisa Daricha Daba wearing Software Engineering Class of 2026 sash',
    title: 'Lecturer & Software Engineer',
    subtitle: 'Software Engineering · Dambi Dollo University',
    position: 'center 12%',
  },
  {
    id: 'workspace',
    label: '03 · Lab',
    src: '/debisa-workspace.jpg',
    alt: 'Debisa Daricha Daba working in the computer lab at Dambi Dollo University',
    title: 'In the Engineering Lab',
    subtitle: 'Teaching, Research & Building · Dambi Dollo University',
    position: 'center 25%',
  },
] as const

const roles = [
  {
    id: 'lecturer',
    title: 'Lecturer in Software Engineering',
    focus: 'Dambi Dollo University · Teaching & Mentorship',
    summary:
      'Teaches core software engineering concepts, guides practical coding and system design, and mentors students on real-world software and graduation projects.',
  },
  {
    id: 'fullstack',
    title: 'Full-Stack Web Developer (MERN)',
    focus: 'React.js · Node.js · Express.js · MongoDB',
    summary:
      'Designs and ships end-to-end web platforms with responsive interfaces, online examination engines, CV workflows, and PostgreSQL/MongoDB persistence.',
  },
  {
    id: 'odoo',
    title: 'Odoo ERP Developer',
    focus: 'Odoo · Python · XML · PostgreSQL',
    summary:
      'Engineers custom Odoo ERP modules and automated business workflows connecting sales, inventory control, accounting, CRM, and HR operations.',
  },
  {
    id: 'backend',
    title: 'REST API & RBAC Architect',
    focus: 'REST APIs · Multi-role Auth · DB Optimization',
    summary:
      'Builds secure backend services with role-based access control (RBAC), marketplace logistics, and local payment tracking such as Telebirr and banks.',
  },
]

function readStoredTheme(): ThemeMode {
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
  return saved === 'daylight' || saved === 'forest' || saved === 'midnight' ? saved : 'midnight'
}

function readStoredAccent(): AccentTone {
  const saved = window.localStorage.getItem(ACCENT_STORAGE_KEY)
  return saved === 'coral' || saved === 'emerald' || saved === 'lime' || saved === 'cyan' ? saved : 'coral'
}

function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [themeOpen, setThemeOpen] = useState(false)
  const [theme, setTheme] = useState<ThemeMode>(readStoredTheme)
  const [accent, setAccent] = useState<AccentTone>(readStoredAccent)
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [activePhotoIndex, setActivePhotoIndex] = useState(0)
  const [lightboxPhotoIndex, setLightboxPhotoIndex] = useState<number | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [activeSection, setActiveSection] = useState('about')
  const [formState, setFormState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [formError, setFormError] = useState('')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.accent = accent
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    window.localStorage.setItem(ACCENT_STORAGE_KEY, accent)

    const themeColor = themeOptions.find((item) => item.id === theme)?.bgHex ?? '#0b0f17'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor)
  }, [theme, accent])

  useEffect(() => {
    function onScroll() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0)

      const sections = ['about', 'work', 'skills', 'experience', 'contact']
      for (const id of [...sections].reverse()) {
        const element = document.getElementById(id)
        if (element && element.getBoundingClientRect().top <= 160) {
          setActiveSection(id)
          break
        }
      }
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSelectedProject(null)
        setLightboxPhotoIndex(null)
        setThemeOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setFormState('sending')
    setFormError('')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
      })
      if (!response.ok) {
        let message = `Message could not be sent (HTTP ${response.status}).`
        try {
          const data = await response.json() as { error?: string }
          if (data.error) message = data.error
        } catch {
          // Keep HTTP status fallback when response is not JSON.
        }
        setFormError(message)
        setFormState('error')
        return
      }
      form.reset()
      setFormState('sent')
    } catch {
      setFormError('Unable to reach the server. Please try again in a moment.')
      setFormState('error')
    }
  }

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey((current) => (current === key ? null : current)), 1800)
    } catch {
      setCopiedKey(null)
    }
  }

  const closeMenu = () => setMenuOpen(false)
  const categories = ['All', ...projects.map((project) => project.category)]
  const visibleProjects = activeCategory === 'All'
    ? projects
    : projects.filter((project) => project.category === activeCategory)

  return (
    <>
      <div className="scroll-progress" style={{ transform: `scaleX(${scrollProgress})` }} aria-hidden="true" />

      <header className="site-header">
        <a className="brand-lockup" href="#home" onClick={closeMenu} aria-label="Debisa Daricha Daba, home">
          <img className="brand-logo" src="/logo-debisa.jpg" alt="Debisa Daricha Daba logo" />
          <div className="brand-text">
            <span className="wordmark">
              DD<span>.</span>
            </span>
            <span className="brand-role">LECTURER &amp; SOFTWARE ENGINEER · FULL-STACK &amp; ODOO ERP</span>
          </div>
        </a>

        <div className="header-right">
          <nav className={menuOpen ? 'main-nav main-nav--open' : 'main-nav'} aria-label="Main navigation">
            <a className={activeSection === 'about' ? 'is-active' : undefined} href="#about" onClick={closeMenu}>
              About
            </a>
            <a className={activeSection === 'work' ? 'is-active' : undefined} href="#work" onClick={closeMenu}>
              Projects
            </a>
            <a className={activeSection === 'skills' ? 'is-active' : undefined} href="#skills" onClick={closeMenu}>
              Skills
            </a>
            <a className={activeSection === 'experience' ? 'is-active' : undefined} href="#experience" onClick={closeMenu}>
              Background
            </a>
            <a className="nav-contact" href="#contact" onClick={closeMenu}>
              Let&apos;s talk <ArrowUpRight size={15} />
            </a>
          </nav>

          <div className="theme-control">
            <button
              className="theme-trigger"
              type="button"
              onClick={() => setThemeOpen((open) => !open)}
              aria-expanded={themeOpen}
              aria-label="Customize background and text colors"
            >
              <span className="theme-swatch-dot" />
              <span>Colors</span>
              <Palette size={15} />
            </button>

            {themeOpen && (
              <div className="theme-popover" role="dialog" aria-label="Theme and text color settings">
                <div className="theme-popover-head">
                  <span>APPEARANCE</span>
                  <button
                    className="theme-reset"
                    type="button"
                    onClick={() => {
                      setTheme('midnight')
                      setAccent('coral')
                    }}
                  >
                    Reset
                  </button>
                </div>

                <div className="theme-group">
                  <span className="theme-group-label">BACKGROUND THEME</span>
                  <div className="theme-pills">
                    <button
                      type="button"
                      className={theme === 'midnight' ? 'theme-pill is-selected' : 'theme-pill'}
                      onClick={() => setTheme('midnight')}
                    >
                      <Moon size={12} /> Midnight
                    </button>
                    <button
                      type="button"
                      className={theme === 'daylight' ? 'theme-pill is-selected' : 'theme-pill'}
                      onClick={() => setTheme('daylight')}
                    >
                      <Sun size={12} /> Daylight
                    </button>
                    <button
                      type="button"
                      className={theme === 'forest' ? 'theme-pill is-selected' : 'theme-pill'}
                      onClick={() => setTheme('forest')}
                    >
                      <Trees size={12} /> Forest
                    </button>
                  </div>
                </div>

                <div className="theme-group">
                  <span className="theme-group-label">TEXT &amp; ACCENT COLOR</span>
                  <div className="accent-grid">
                    {accentOptions.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={accent === item.id ? 'accent-chip is-selected' : 'accent-chip'}
                        onClick={() => setAccent(item.id)}
                      >
                        <i style={{ background: item.swatch }} />
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            className="menu-toggle"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <p className="eyebrow eyebrow--badge">
              <span className="availability-dot" /> LECTURER IN SOFTWARE ENGINEERING · FULL-STACK &amp; ODOO ERP
            </p>
            <h1>
              Building useful
              <br />
              things for <span>people.</span>
            </h1>
            <p className="hero-intro">
              I&apos;m Debisa Daricha Daba, a Lecturer in Software Engineering at Dambi Dollo University and a
              Full-Stack &amp; Odoo ERP Developer turning ideas into impact through React, Node.js, Express,
              PostgreSQL, MongoDB, and Odoo.
            </p>
            <div className="hero-actions">
              <a className="button button--primary" href="#work">
                Explore my work <ArrowDownRight size={17} />
              </a>
              <a className="button button--ghost" href="/Debisa-CV.html" download="Debisa-Daricha-Daba-CV.html">
                Download CV <ArrowDown size={15} />
              </a>
            </div>
            <div className="hero-meta">
              <span>
                <MapPin size={15} /> Addis Ababa, Ethiopia
              </span>
              <span className="meta-divider" />
              <span>Open to opportunities</span>
            </div>
          </div>

          <aside className="hero-showcase" aria-label="Debisa Daricha Daba brand showcase">
            <div className="showcase-top">
              <span>BUILT WITH LOGIC, DRIVEN BY PURPOSE</span>
              <span className="showcase-badge">
                <Sparkles size={12} /> BSc SE · 3.75
              </span>
            </div>
            <div className="showcase-frame">
              <img
                className="showcase-image"
                src={showcasePhotos[activePhotoIndex].src}
                alt={showcasePhotos[activePhotoIndex].alt}
                style={{ objectPosition: showcasePhotos[activePhotoIndex].position }}
              />
              <button
                className="showcase-expand"
                type="button"
                onClick={() => setLightboxPhotoIndex(activePhotoIndex)}
                aria-label="Open full-size photo"
              >
                <Maximize2 size={14} />
              </button>
              <div className="showcase-overlay">
                <strong>{showcasePhotos[activePhotoIndex].title}</strong>
                <span>{showcasePhotos[activePhotoIndex].subtitle}</span>
              </div>
            </div>
            <div className="showcase-switcher" role="tablist" aria-label="Switch showcase portrait">
              {showcasePhotos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  role="tab"
                  aria-selected={activePhotoIndex === index}
                  className={activePhotoIndex === index ? 'showcase-tab is-active' : 'showcase-tab'}
                  onClick={() => setActivePhotoIndex(index)}
                >
                  {photo.label}
                </button>
              ))}
            </div>
            <div className="showcase-pillars" aria-label="Engineering pillars">
              <span>CODE</span>
              <span>SOLVE</span>
              <span>INNOVATE</span>
              <span>REPEAT</span>
            </div>
          </aside>
        </section>

        <section className="mission-strip" aria-label="Engineering delivery lifecycle">
          <div className="section-wrap mission-strip-inner">
            <p className="mission-quote">
              <strong>&ldquo;First, solve the problem.</strong> Then, write the code.&rdquo;
            </p>
            <div className="mission-steps">
              {workflowStages.map((stage) => (
                <span className="mission-step" key={stage}>
                  <CheckCircle2 size={13} /> {stage}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="intro-band" id="about">
          <div className="section-wrap">
            <div className="intro-layout">
              <div className="intro-content">
                <p className="eyebrow">
                  WHO IS DEBISA DARICHA DABA? <span className="eyebrow-line" />
                </p>
                <h2>
                  Curious by nature.
                  <br />
                  <span>Engineer by practice.</span>
                </h2>
                <div className="intro-detail">
                  <div className="intro-paragraphs">
                    <p>
                      I&apos;m Debisa Daricha Daba—an Ethiopian Software Engineering Lecturer at Dambi Dollo University
                      and Full-Stack Developer driven by a simple rule: <em>first solve the problem, then write the
                      code.</em> After earning my B.Sc. in Software Engineering with a 3.75/4.00 CGPA, I stayed connected
                      to academia as a lecturer while engineering real-world software systems.
                    </p>
                    <p>
                      Across teaching and production engineering, I focus on the complete lifecycle—research, design,
                      development, testing, and deployment. My work spans MERN stack platforms, Flutter mobile apps like
                      DEBISAN, multi-role REST APIs with RBAC security, and custom Odoo ERP modules for growing
                      organizations.
                    </p>
                  </div>
                  <a className="circle-link" href="#experience" aria-label="Read about my background">
                    <ArrowDownRight size={20} />
                  </a>
                </div>
              </div>

              <button
                type="button"
                className="about-photo-card"
                onClick={() => setLightboxPhotoIndex(2)}
                aria-label="Open full-size lab workspace photo"
              >
                <img
                  src="/debisa-workspace.jpg"
                  alt="Debisa Daricha Daba working in the Software Engineering lab"
                />
                <span className="about-photo-expand" aria-hidden="true">
                  <Maximize2 size={14} />
                </span>
                <div className="about-photo-caption">
                  <span>IN THE LAB</span>
                  <strong>Dambi Dollo University</strong>
                </div>
              </button>
            </div>

            <div className="about-highlights" aria-label="Profile highlights">
              {aboutHighlights.map((item) => (
                <div className="about-highlight" key={item.value}>
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            <div className="roles-grid" aria-label="Engineering roles and specializations">
              {roles.map((role, index) => (
                <article className="role-card" key={role.id}>
                  <div className="role-card-icon" aria-hidden="true">
                    {index === 0 && <BookOpen size={17} />}
                    {index === 1 && <Code2 size={17} />}
                    {index === 2 && <Building size={17} />}
                    {index === 3 && <Database size={17} />}
                  </div>
                  <h3>{role.title}</h3>
                  <span className="role-focus">{role.focus}</span>
                  <p>{role.summary}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="work-section section-wrap" id="work">
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                SELECTED PROJECTS <span className="eyebrow-line" />
              </p>
              <h2>
                Featured engineering
                <br />
                <span>projects.</span>
              </h2>
            </div>
            <p className="heading-note">
              Full-stack web platforms, enterprise ERP implementation, and agricultural technology.
            </p>
          </div>

          <div className="filter-bar" role="tablist" aria-label="Filter projects by category">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeCategory === category}
                className={activeCategory === category ? 'filter-pill is-active' : 'filter-pill'}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="project-grid">
            {visibleProjects.map((project) => (
              <article className="project-card" key={project.number}>
                <div className="project-visual">
                  {project.image ? (
                    <img className="project-image" src={project.image} alt={`${project.name} preview`} loading="lazy" />
                  ) : (
                    <div className="project-mockup" aria-hidden="true">
                      <span className="project-mockup-kicker">{project.category}</span>
                      <strong>{project.name}</strong>
                      <div className="project-mockup-pills">
                        <span>Nearby Search</span>
                        <span>Medicine Lookup</span>
                        <span>Mobile Ready</span>
                      </div>
                    </div>
                  )}
                  <span className="visual-stamp">{project.number}</span>
                </div>
                <div className="project-info">
                  <div className="project-title-row">
                    <span>
                      {project.number} / {String(projects.length).padStart(2, '0')}
                    </span>
                    <span>{project.category}</span>
                  </div>
                  <h3>{project.name}</h3>
                  <p>{project.description}</p>
                  <div className="project-tags">
                    {project.stack.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                  <button
                    className="project-detail-btn"
                    type="button"
                    onClick={() => setSelectedProject(project)}
                  >
                    View highlights <ArrowUpRight size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="skills-band" id="skills">
          <div className="section-wrap skills-layout">
            <div className="skills-heading">
              <p className="eyebrow">
                CORE TECHNOLOGIES <span className="eyebrow-line" />
              </p>
              <h2>
                Good tools.
                <br />
                <span>Better outcomes.</span>
              </h2>
              <p>Technologies I use to build web products, database-driven applications, and enterprise systems.</p>
            </div>
            <div className="skills-list">
              {skills.map((skill) => (
                <div className="skill-row" key={skill.group}>
                  <h3>{skill.group}</h3>
                  <div>
                    {skill.items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="background-section section-wrap" id="experience">
          <div className="section-heading background-heading">
            <div>
              <p className="eyebrow">
                EDUCATION &amp; DIRECTION <span className="eyebrow-line" />
              </p>
              <h2>
                Rooted in learning.
                <br />
                <span>Ready to build.</span>
              </h2>
            </div>
            <div className="education-mark" aria-hidden="true">
              <img src="/logo-debisa.jpg" alt="" />
            </div>
          </div>

          <div className="background-grid">
            <div className="timeline-cards">
              <article className="education-entry">
                <div className="education-year">
                  CLASS OF
                  <br />
                  2025
                </div>
                <div className="education-main">
                  <h3>BSc in Software Engineering</h3>
                  <p>Dambi Dollo University · Project Defense Successfully Completed</p>
                </div>
                <div className="education-result">
                  <span>CGPA</span>
                  <strong>
                    3.75 <small>/ 4.00</small>
                  </strong>
                </div>
                <ArrowUpRight className="education-arrow" size={20} aria-hidden="true" />
              </article>

              <article className="experience-entry">
                <div className="education-year">ACADEMIC ROLE</div>
                <div className="education-main">
                  <h3>Lecturer in Software Engineering</h3>
                  <p>Dambi Dollo University</p>
                </div>
                <p className="experience-summary">
                  Teaching software engineering principles, guiding students on software architecture and implementation,
                  and mentoring project defense teams.
                </p>
              </article>

              <article className="experience-entry">
                <div className="education-year">ENGINEERING</div>
                <div className="education-main">
                  <h3>Full-Stack Developer &amp; Odoo ERP Developer</h3>
                  <p>MERN Stack · REST APIs · Custom ERP Modules</p>
                </div>
                <p className="experience-summary">
                  Building full-stack web platforms (AgriLink Ethiopia, Web-Based Job Portal System), RBAC &amp;
                  multi-role REST APIs, and custom Odoo ERP modules integrating sales, inventory, CRM, accounting, and HR.
                </p>
              </article>
            </div>

            <button
              type="button"
              className="academic-spotlight"
              onClick={() => setLightboxPhotoIndex(1)}
              aria-label="Inspect Software Engineering academic portrait"
            >
              <img
                src="/debisa-portrait.jpg"
                alt="Debisa Daricha Daba wearing Software Engineering Class of 2026 sash"
              />
              <div className="academic-spotlight-caption">
                <span>DAMBI DOLLO UNIVERSITY</span>
                <strong>Software Engineering · Lecturer &amp; Mentor</strong>
              </div>
            </button>
          </div>

          <div className="interest-note">
            <span>AREAS OF INTEREST</span>
            <p>
              Software Engineering Education <i>/</i> Full-stack MERN development <i>/</i> REST API &amp; RBAC
              architecture <i>/</i> Custom Odoo ERP systems
            </p>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="section-wrap contact-layout">
            <div className="contact-copy">
              <p className="eyebrow">
                HAVE A PROJECT IN MIND? <span className="eyebrow-line" />
              </p>
              <h2>
                Let&apos;s make
                <br />
                something <span>matter.</span>
              </h2>
              <p className="contact-lede">
                Have an opportunity, a collaboration, or just want to talk about software? Send a note or copy my
                direct contact details below.
              </p>
              <div className="contact-links--profiles">
                <a className="contact-chip" href="mailto:debisadaricha3@gmail.com">
                  <Mail size={15} /> debisadaricha3@gmail.com
                </a>
                <button
                  type="button"
                  className={copiedKey === 'email' ? 'contact-chip contact-chip--copied' : 'contact-chip'}
                  onClick={() => void handleCopy('email', 'debisadaricha3@gmail.com')}
                  aria-label="Copy email address"
                >
                  {copiedKey === 'email' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedKey === 'email' ? 'Copied email' : 'Copy email'}
                </button>
                <a className="contact-chip" href="tel:+251910905895">
                  <Phone size={15} /> +251 910 905 895
                </a>
                <a className="contact-chip" href="tel:+251918342587">
                  <Phone size={15} /> +251 918 342 587
                </a>
                <a className="contact-chip" href="https://github.com/DebisanD" target="_blank" rel="noreferrer">
                  GitHub <ArrowUpRight size={14} />
                </a>
                <a className="contact-chip" href="https://www.facebook.com/debisa.daricha.1" target="_blank" rel="noreferrer">
                  Facebook <ArrowUpRight size={14} />
                </a>
                <a className="contact-chip" href="https://t.me/Deebiisan" target="_blank" rel="noreferrer">
                  Telegram <ArrowUpRight size={14} />
                </a>
                <a className="contact-chip" href="https://t.me/MaalanJira" target="_blank" rel="noreferrer">
                  Telegram / Maalan Jira <ArrowUpRight size={14} />
                </a>
                <a className="contact-chip" href="https://www.instagram.com/debisa.daricha" target="_blank" rel="noreferrer">
                  Instagram <ArrowUpRight size={14} />
                </a>
                <span className="contact-location">
                  <MapPin size={15} /> Ethiopia / Remote ready
                </span>
              </div>
            </div>

            <form className="contact-form" onSubmit={handleSubmit}>
              <label htmlFor="name">Your name</label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Name"
                autoComplete="name"
                minLength={2}
                maxLength={100}
                required
              />
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                maxLength={254}
                required
              />
              <label htmlFor="message">What&apos;s on your mind?</label>
              <textarea
                id="message"
                name="message"
                placeholder="Tell me a little about it..."
                rows={4}
                minLength={10}
                maxLength={5000}
                required
              />
              <button className="button button--accent" type="submit" disabled={formState === 'sending'}>
                {formState === 'sent' ? 'Message sent' : formState === 'sending' ? 'Sending...' : 'Send message'}
                {formState === 'sent' ? <Check size={17} /> : <Send size={16} />}
              </button>
              <p className={`form-feedback form-feedback--${formState}`} aria-live="polite">
                {formState === 'sent' && 'Thanks for reaching out. Your message is on its way.'}
                {formState === 'error' && (formError || 'Message could not be sent. Please try again in a moment.')}
              </p>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer section-wrap">
        <a className="brand-lockup" href="#home">
          <img className="brand-logo" src="/logo-debisa.jpg" alt="Debisa Daricha Daba logo" />
          <span className="wordmark">
            DD<span>.</span>
          </span>
        </a>
        <p>Code. Solve. Innovate. Repeat.</p>
        <div className="footer-actions">
          <a className="back-top" href="/admin">
            ADMIN PORTAL <ArrowUpRight size={14} />
          </a>
          <a className="back-top" href="#home">
            BACK TO TOP <ArrowUpRight size={14} />
          </a>
        </div>
      </footer>

      {lightboxPhotoIndex !== null && (
        <div
          className="project-modal-backdrop"
          role="presentation"
          onClick={() => setLightboxPhotoIndex(null)}
        >
          <div
            className="photo-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={showcasePhotos[lightboxPhotoIndex].title}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              type="button"
              onClick={() => setLightboxPhotoIndex(null)}
              aria-label="Close photo preview"
            >
              <X size={18} />
            </button>
            <img
              src={showcasePhotos[lightboxPhotoIndex].src}
              alt={showcasePhotos[lightboxPhotoIndex].alt}
            />
            <div className="photo-lightbox-bar">
              <div>
                <strong>{showcasePhotos[lightboxPhotoIndex].title}</strong>
                <span>{showcasePhotos[lightboxPhotoIndex].subtitle}</span>
              </div>
              <div className="photo-lightbox-tabs">
                {showcasePhotos.map((photo, index) => (
                  <button
                    key={photo.id}
                    type="button"
                    className={lightboxPhotoIndex === index ? 'showcase-tab is-active' : 'showcase-tab'}
                    onClick={() => setLightboxPhotoIndex(index)}
                  >
                    {photo.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedProject && (
        <div
          className="project-modal-backdrop"
          role="presentation"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="project-modal-media">
              {selectedProject.image ? (
                <img src={selectedProject.image} alt={`${selectedProject.name} preview`} />
              ) : (
                <div className="project-mockup project-mockup--modal" aria-hidden="true">
                  <span className="project-mockup-kicker">{selectedProject.category}</span>
                  <strong>{selectedProject.name}</strong>
                </div>
              )}
              <button
                className="modal-close"
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
              >
                <X size={18} />
              </button>
            </div>
            <div className="project-modal-body">
              <div className="project-title-row">
                <span>
                  {selectedProject.number} / {String(projects.length).padStart(2, '0')}
                </span>
                <span>{selectedProject.category}</span>
              </div>
              <h3 id="project-modal-title">{selectedProject.name}</h3>
              <p>{selectedProject.description}</p>
              <ul className="project-highlights">
                {selectedProject.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="project-tags">
                {selectedProject.stack.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Portfolio
