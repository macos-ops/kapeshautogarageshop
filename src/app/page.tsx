import BookingForm from "@/components/BookingForm";

const services = [
  {
    number: "01",
    title: "Engine Diagnostics",
    description:
      "Find faults accurately with professional vehicle diagnostic checks.",
  },
  {
    number: "02",
    title: "Engine Repair",
    description:
      "Reliable engine troubleshooting, repairs and routine maintenance.",
  },
  {
    number: "03",
    title: "Brake & Suspension",
    description:
      "Keep your vehicle safe, stable and ready for the road.",
  },
  {
    number: "04",
    title: "Oil & General Service",
    description:
      "Oil changes, filters, inspections and scheduled vehicle servicing.",
  },
  {
    number: "05",
    title: "Electrical Systems",
    description:
      "Help with batteries, wiring, starting issues and electrical faults.",
  },
  {
    number: "06",
    title: "Vehicle Inspection",
    description:
      "Identify potential problems and understand what your vehicle needs.",
  },
];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#">
          <span className="brand-icon">K</span>
          <span>
            KAPESH <strong>AUTO GARAGE</strong>
            <small>PROFESSIONAL AUTOMOTIVE CARE</small>
          </span>
        </a>

        <nav className="navigation">
          <a href="#home">Home</a>
          <a href="#services">Services</a>
          <a href="#about">About us</a>
        </nav>

        <a className="header-cta" href="#booking">
          Book a service ↗
        </a>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="status-dot" />
            YOUR TRUSTED AUTOMOTIVE PARTNER
          </div>

          <h1>
            KEEP YOUR CAR.
            <br />
            <span>ON THE ROAD.</span>
          </h1>

          <p className="hero-description">
            Professional vehicle maintenance and repair you can count on.
            Quality workmanship, honest communication and service built
            around you.
          </p>

          <div className="hero-actions">
            <a className="button-primary" href="#booking">
              Book your service <span>↗</span>
            </a>
            <a className="button-outline" href="#services">
              Explore services
            </a>
          </div>

          <div className="hero-details">
            <div>
              <strong>01</strong>
              <span>Expert care</span>
            </div>
            <div>
              <strong>02</strong>
              <span>Quality repairs</span>
            </div>
            <div>
              <strong>03</strong>
              <span>Customer first</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-grid" />
          <div className="visual-label">ENGINEERED FOR THE ROAD</div>
          <div className="car-art" aria-label="Automotive illustration">
            <svg
              viewBox="0 0 640 350"
              role="img"
              aria-label="Stylized sports car illustration"
            >
              <defs>
                <linearGradient id="carPaint" x1="0" y1="0" x2="0.8" y2="1">
                  <stop offset="0%" stopColor="#ffdf70" />
                  <stop offset="45%" stopColor="#e7a900" />
                  <stop offset="100%" stopColor="#8b5700" />
                </linearGradient>
              </defs>
              <ellipse
                cx="330"
                cy="292"
                rx="250"
                ry="25"
                fill="#000"
                opacity=".55"
              />
              <path
                d="M80 235 L110 195 L205 174 L277 105 Q293 90 326 91 L414 102 Q435 107 457 134 L512 180 L563 201 L581 239 L565 269 L87 269 L63 253 Z"
                fill="url(#carPaint)"
                stroke="#ffe59a"
                strokeWidth="3"
              />
              <path
                d="M220 170 L290 111 Q301 103 324 105 L360 109 L390 169 Z"
                fill="#17202a"
                stroke="#ffdc68"
                strokeWidth="3"
              />
              <path
                d="M371 111 L408 117 Q423 121 438 142 L459 169 L401 169 Z"
                fill="#17202a"
                stroke="#ffdc68"
                strokeWidth="3"
              />
              <path
                d="M117 202 L197 183 L450 184 L510 201 L485 219 L123 219 Z"
                fill="#f5c64e"
                opacity=".65"
              />
              <path
                d="M80 235 L145 237 L130 252 L73 251 Z"
                fill="#fff0bd"
              />
              <path
                d="M510 218 L566 225 L559 242 L509 238 Z"
                fill="#ff453a"
              />
              <path
                d="M259 223 L350 223 L350 230 L259 230 Z"
                fill="#252525"
              />
              <circle
                cx="180"
                cy="265"
                r="45"
                fill="#101214"
                stroke="#777"
                strokeWidth="6"
              />
              <circle cx="180" cy="265" r="23" fill="#bfc4c8" />
              <circle cx="180" cy="265" r="10" fill="#343a40" />
              <circle
                cx="468"
                cy="265"
                r="45"
                fill="#101214"
                stroke="#777"
                strokeWidth="6"
              />
              <circle cx="468" cy="265" r="23" fill="#bfc4c8" />
              <circle cx="468" cy="265" r="10" fill="#343a40" />
            </svg>
          </div>
          <div className="visual-caption">
            <span>BUILT ON PRECISION.</span>
            <span>DRIVEN BY TRUST.</span>
          </div>
        </div>
      </section>

      <section className="services section" id="services">
        <div className="section-heading">
          <div>
            <span className="eyebrow">WHAT WE DO</span>
            <h2>Care for every mile.</h2>
          </div>
          <p>
            From routine maintenance to complex repairs, get the care your
            vehicle deserves.
          </p>
        </div>

        <div className="service-grid">
          {services.map((service) => (
            <article className="service-card" key={service.number}>
              <span className="service-number">{service.number}</span>
              <div className="service-symbol">↗</div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <a href="#booking">Request service <span>→</span></a>
            </article>
          ))}
        </div>
      </section>

      <section className="about section" id="about">
        <div className="about-mark">K<span>.</span></div>
        <div>
          <span className="eyebrow">THE KAPESH STANDARD</span>
          <h2>Your vehicle deserves the right hands.</h2>
          <p>
            We aim to make vehicle care straightforward, with clear
            communication, dependable workmanship and service tailored to
            your needs.
          </p>
        </div>
      </section>

    <BookingForm /> 

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-icon">K</span>
          <span>
            KAPESH <strong>AUTO GARAGE</strong>
            <small>PROFESSIONAL AUTOMOTIVE CARE</small>
          </span>
        </a>
        <p>Quality care. Dependable repairs. Every journey.</p>
       <span>© 2026 Kapesh Auto Garage</span> 
      </footer>
    </main>
  );
}
