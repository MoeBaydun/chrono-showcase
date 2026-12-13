import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowUpRight, ArrowUp } from 'lucide-react';
import ChronoAssembly3D from './components/ChronoAssembly3D';
import GoldLensCursor from './components/GoldLensCursor';
import { FINISHES, STATS, FEATURES, SPECS } from './data/productData';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [activeFinish, setActiveFinish] = useState(FINISHES[0]);
  const [scrolled, setScrolled] = useState(false);

  const rootRef = useRef(null);
  const progressRef = useRef(null);
  const lenisRef = useRef(null);
  const hSectionRef = useRef(null);
  const hTrackRef = useRef(null);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenisRef.current = lenis;

    const onScroll = ({ progress, scroll }) => {
      ScrollTrigger.update();
      setScrolled(scroll > 40);
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    lenis.on('scroll', onScroll);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', onScroll);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-in', {
        y: 36,
        opacity: 0,
        duration: 1.0,
        stagger: 0.1,
        ease: 'expo.out',
        clearProps: 'transform',
      });

      gsap.to('.lux-hero-center', {
        yPercent: -18,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: '.lux-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      document.querySelectorAll('.stat-val-num').forEach((el) => {
        const target = Number(el.getAttribute('data-target') || '0');
        const c = { val: 0 };
        gsap.to(c, {
          val: target,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.lux-stats-grid', start: 'top 82%', once: true },
          onUpdate: () => {
            el.textContent = String(Math.round(c.val));
          },
        });
      });

      if (hSectionRef.current && hTrackRef.current) {
        gsap.to(hTrackRef.current, {
          x: () => -(hTrackRef.current.scrollWidth - window.innerWidth + 96),
          ease: 'none',
          scrollTrigger: {
            trigger: hSectionRef.current,
            start: 'top top',
            end: () => `+=${Math.max(850, hTrackRef.current.scrollWidth - window.innerWidth + 220)}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
      }

      gsap.from('.lux-spec-row', {
        y: 26,
        opacity: 0,
        stagger: 0.08,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.lux-spec-table', start: 'top 84%', once: true },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const jump = (id) => {
    lenisRef.current?.scrollTo(id, { offset: -20, duration: 1.1 });
  };

  return (
    <div ref={rootRef}>
      <ChronoAssembly3D finish={activeFinish} />
      <div className="vignette" aria-hidden="true" />
      <div ref={progressRef} className="gold-progress" aria-hidden="true" />
      <GoldLensCursor />

      <header className={`lux-header ${scrolled ? 'is-scrolled' : ''}`}>
        <button type="button" className="lux-brand" onClick={() => jump('#hero')} data-lens="HOME">
          YOUR BRAND
        </button>

        <ul className="lux-nav">
          <li><button type="button" className="lux-nav-link" onClick={() => jump('#stats')} data-lens="VIEW">Craft</button></li>
          <li><button type="button" className="lux-nav-link" onClick={() => jump('#features')} data-lens="VIEW">Features</button></li>
          <li><button type="button" className="lux-nav-link" onClick={() => jump('#specs')} data-lens="VIEW">Specs</button></li>
        </ul>

        <button type="button" className="lux-btn" onClick={() => jump('#reserve')} data-lens="RESERVE">
          <span>Reserve</span>
          <ArrowUpRight size={13} />
        </button>
      </header>

      <main className="lux-main">
        {/* Section 1: Hero */}
        <section id="hero" className="lux-hero">
          <div className="lux-hero-center">
            <span className="eyebrow hero-in">Edition 01 — Flagship Launch</span>
            <h1 className="lux-hero-title hero-in">
              Precision
              <span>In Motion.</span>
            </h1>
            <p className="lux-sub hero-in">
              A dark, sculptural product launch template crafted for watches, hardware, audio gear,
              or any flagship release. Move your pointer to inspect the 3D core and scroll to
              separate its layers.
            </p>
            <div className="lux-hero-actions hero-in">
              <button type="button" className="lux-btn is-solid" onClick={() => jump('#features')} data-lens="EXPLORE">
                <span>Discover Features</span>
                <ArrowUpRight size={14} />
              </button>
              <button type="button" className="lux-btn" onClick={() => jump('#specs')} data-lens="SPECS">
                <span>View Specs</span>
              </button>
            </div>
          </div>

          <div className="lux-hero-bottom hero-in">
            <div className="edition-switcher">
              <span>Finish: {activeFinish.name}</span>
              {FINISHES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-label={`Select ${f.name}`}
                  className={`swatch-btn ${activeFinish.id === f.id ? 'is-active' : ''}`}
                  style={{ background: f.swatch }}
                  onClick={() => setActiveFinish(f)}
                  data-lens="SELECT"
                />
              ))}
            </div>
            <span>Scroll to separate 3D layers</span>
          </div>
        </section>

        {/* Section 2: Stats */}
        <section id="stats" className="lux-stats-band">
          <div className="lux-wrap">
            <span className="eyebrow">01 — Engineering</span>
            <h2 className="lux-h2">Built to endure every detail.</h2>
            <p className="lux-sub">
              Replace these metrics with your own product benchmarks, battery life, tolerances, or
              performance milestones.
            </p>

            <div className="lux-stats-grid">
              {STATS.map((s) => (
                <div key={s.label} className="lux-stat-card" data-lens="INSPECT">
                  <div className="lux-stat-val">
                    <span className="stat-val-num" data-target={s.value}>0</span>
                    {s.suffix}
                  </div>
                  <div className="lux-stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: Pinned Horizontal Features */}
        <section id="features" ref={hSectionRef} className="lux-horizontal" data-lens="SCROLL">
          <div className="lux-h-sticky">
            <div className="lux-wrap">
              <span className="eyebrow">02 — Signature Features</span>
              <h2 className="lux-h2">Designed from the inside out.</h2>
            </div>

            <div ref={hTrackRef} className="lux-h-track">
              {FEATURES.map((f) => (
                <article key={f.num} className="lux-feature-card" data-lens="READ">
                  <span className="lux-f-index">FEATURE {f.num}</span>
                  <div>
                    <h3 className="lux-f-title">{f.title}</h3>
                    <p className="lux-f-desc">{f.desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Specifications */}
        <section id="specs" className="lux-details-band">
          <div className="lux-wrap">
            <span className="eyebrow">03 — Specifications</span>
            <h2 className="lux-h2">Technical overview.</h2>

            <div className="lux-spec-table">
              {SPECS.map((sp) => (
                <div key={sp.num} className="lux-spec-row" data-lens="DETAIL">
                  <span className="lux-spec-num">{sp.num}</span>
                  <span className="lux-spec-name">{sp.name}</span>
                  <span className="lux-spec-val">{sp.val}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 5: Reserve Footer */}
        <footer id="reserve" className="lux-footer">
          <div className="lux-wrap">
            <span className="eyebrow">04 — Early Access</span>
            <h2 className="lux-h2">Experience the next release.</h2>
            <p className="lux-sub" style={{ margin: '18px auto 36px' }}>
              Swap this call-to-action for a waitlist signup, preorder button, or direct contact
              link.
            </p>
            <a href="mailto:hello@example.com" className="lux-btn is-solid" data-lens="RESERVE">
              <span>hello@example.com</span>
              <ArrowUpRight size={14} />
            </a>

            <div className="lux-footer-bottom">
              <span>© 2026 Your Brand — Product Launch Template</span>
              <button type="button" className="lux-btn" onClick={() => jump('#hero')} data-lens="TOP">
                <span>Top</span>
                <ArrowUp size={13} />
              </button>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
