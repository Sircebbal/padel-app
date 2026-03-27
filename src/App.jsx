import { useState, useEffect } from "react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const SCHOOLS = [
  { id: 1, name: "Padel Club La Dehesa", address: "El Rodeo 12699, Lo Barnechea", lat: -33.35, lng: -70.53, courts: 6, img: "🏟️" },
  { id: 2, name: "Padel Club Las Condes", address: "Av. Las Condes 12.560", lat: -33.40, lng: -70.56, courts: 4, img: "🏟️" },
  { id: 3, name: "Padel Club Vitacura", address: "Av. Vitacura 7500, Vitacura", lat: -33.38, lng: -70.58, courts: 5, img: "🏟️" },
  { id: 4, name: "Padel Club IV Centenario", address: "Francisco Bilbao 8720", lat: -33.43, lng: -70.61, courts: 3, img: "🏟️" },
];

const TEACHERS = [
  { id: 1, name: "Carlos Mendoza", schoolIds: [1, 2], rating: 4.9, reviews: 134, speciality: "Técnica avanzada", bio: "Ex-jugador profesional con 12 años de experiencia enseñando a todos los niveles.", avatar: "CM", available: true },
  { id: 2, name: "Valentina Ríos", schoolIds: [1, 3], rating: 4.8, reviews: 98, speciality: "Iniciación & niños", bio: "Especialista en metodología de enseñanza para principiantes y jóvenes.", avatar: "VR", available: true },
  { id: 3, name: "Diego Fuentes", schoolIds: [2, 4], rating: 4.7, reviews: 76, speciality: "Táctica de juego", bio: "Enfocado en estrategia y posicionamiento de cancha.", avatar: "DF", available: false },
  { id: 4, name: "Sofía Castillo", schoolIds: [3, 4], rating: 5.0, reviews: 52, speciality: "Alto rendimiento", bio: "Entrenadora certificada WPT con enfoque en jugadores competitivos.", avatar: "SC", available: true },
  { id: 5, name: "Matías Herrera", schoolIds: [1, 4], rating: 4.6, reviews: 89, speciality: "Volea & red", bio: "Dominio técnico del juego en red y finalizaciones.", avatar: "MH", available: true },
];

const AVAILABLE_DATES = [
  { date: "2026-03-28", slots: ["09:00", "10:30", "12:00", "16:00", "18:00"] },
  { date: "2026-03-29", slots: ["08:00", "11:00", "14:00", "17:00", "19:00"] },
  { date: "2026-03-30", slots: ["09:00", "13:00", "15:30", "18:00"] },
  { date: "2026-03-31", slots: ["10:00", "12:00", "16:00"] },
  { date: "2026-04-01", slots: ["09:00", "10:30", "14:00", "17:00", "20:00"] },
  { date: "2026-04-02", slots: ["08:30", "11:00", "15:00", "18:30"] },
  { date: "2026-04-03", slots: ["09:00", "12:30", "16:00", "19:00"] },
];

const COLORS = {
  dark: "#0d1117",
  card: "#161b22",
  border: "#21262d",
  green: "#39d353",
  greenDim: "#26a641",
  greenFaint: "rgba(57,211,83,0.1)",
  greenBorder: "rgba(57,211,83,0.25)",
  text: "#e6edf3",
  muted: "#7d8590",
  white: "#ffffff",
  danger: "#f85149",
  warning: "#d29922",
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const gStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&family=Inter:wght@300;400;500;600&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${COLORS.dark}; color: ${COLORS.text}; font-family: 'Inter', sans-serif; min-height: 100vh; }
  ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: ${COLORS.dark}; } ::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 3px; }
  .fade-in { animation: fadeIn .35s ease both; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
  .slide-up { animation: slideUp .4s cubic-bezier(.16,1,.3,1) both; }
  @keyframes slideUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
  .pulse { animation: pulse 2s ease infinite; }
  @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: .5; } }
`;

// ─── HELPER COMPONENTS ────────────────────────────────────────────────────────
const Btn = ({ children, onClick, variant = "primary", disabled, style = {}, size = "md" }) => {
  const base = {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    border: "none", cursor: disabled ? "not-allowed" : "pointer", fontFamily: "'Inter', sans-serif",
    fontWeight: 600, borderRadius: 8, transition: "all .18s ease", opacity: disabled ? .5 : 1,
    ...(size === "sm" ? { padding: "8px 16px", fontSize: 13 } : size === "lg" ? { padding: "14px 28px", fontSize: 16 } : { padding: "11px 22px", fontSize: 14 }),
  };
  const variants = {
    primary: { background: COLORS.green, color: COLORS.dark },
    secondary: { background: COLORS.card, color: COLORS.text, border: `1px solid ${COLORS.border}` },
    ghost: { background: "transparent", color: COLORS.muted, border: `1px solid ${COLORS.border}` },
    danger: { background: COLORS.danger, color: "#fff" },
  };
  return <button onClick={disabled ? undefined : onClick} style={{ ...base, ...variants[variant], ...style }}>{children}</button>;
};

const Badge = ({ children, color = COLORS.green }) => (
  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: `${color}22`, color, border: `1px solid ${color}44` }}>{children}</span>
);

const Stars = ({ rating }) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span style={{ color: COLORS.warning, fontSize: 12, display: "flex", alignItems: "center", gap: 2 }}>
      {[...Array(5)].map((_, i) => <span key={i}>{i < full ? "★" : (i === full && half ? "½" : "☆")}</span>)}
      <span style={{ color: COLORS.muted, marginLeft: 4 }}>{rating}</span>
    </span>
  );
};

const Avatar = ({ initials, size = 44, color = COLORS.greenDim }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: `${color}33`, border: `2px solid ${color}66`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.33, fontWeight: 700, color, flexShrink: 0 }}>{initials}</div>
);

const Card = ({ children, style = {}, onClick }) => (
  <div onClick={onClick} style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20, cursor: onClick ? "pointer" : "default", transition: "border-color .18s, transform .18s", ...style }}
    onMouseEnter={e => { if (onClick) { e.currentTarget.style.borderColor = COLORS.greenDim; e.currentTarget.style.transform = "translateY(-2px)"; } }}
    onMouseLeave={e => { if (onClick) { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.transform = "none"; } }}>
    {children}
  </div>
);

const StepIndicator = ({ current, total }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 32 }}>
    {[...Array(total)].map((_, i) => (
      <div key={i} style={{ display: "flex", alignItems: "center" }}>
        <div style={{ width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, background: i < current ? COLORS.green : i === current ? COLORS.greenFaint : COLORS.card, border: `2px solid ${i <= current ? COLORS.green : COLORS.border}`, color: i < current ? COLORS.dark : i === current ? COLORS.green : COLORS.muted, transition: "all .3s" }}>{i < current ? "✓" : i + 1}</div>
        {i < total - 1 && <div style={{ width: 32, height: 2, background: i < current ? COLORS.green : COLORS.border, transition: "background .3s" }} />}
      </div>
    ))}
  </div>
);

const SectionTitle = ({ children, sub }) => (
  <div style={{ marginBottom: 24 }}>
    <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 32, fontWeight: 800, letterSpacing: 1, color: COLORS.text, textTransform: "uppercase" }}>{children}</h2>
    {sub && <p style={{ color: COLORS.muted, marginTop: 4, fontSize: 14 }}>{sub}</p>}
  </div>
);

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
const Navbar = ({ view, setView, user, setUser }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <nav style={{ background: COLORS.card, borderBottom: `1px solid ${COLORS.border}`, position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(12px)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div onClick={() => setView("home")} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: COLORS.green, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🎾</div>
          <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 22, fontWeight: 800, letterSpacing: 1.5, textTransform: "uppercase", color: COLORS.text }}>Padel<span style={{ color: COLORS.green }}>Pro</span></span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {[{ label: "Reservar", v: "book" }, { label: "Profesores", v: "teachers" }, { label: "Sedes", v: "schools" }].map(({ label, v }) => (
            <button key={v} onClick={() => setView(v)} style={{ background: "none", border: "none", color: view === v ? COLORS.green : COLORS.muted, fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, padding: "8px 14px", cursor: "pointer", borderRadius: 6, transition: "color .18s" }}>{label}</button>
          ))}
          {user ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: 12 }}>
              {user.role === "teacher" && (
                <Btn size="sm" onClick={() => setView("teacher-dashboard")} variant="secondary">
                  📋 Mi Panel
                </Btn>
              )}
              <Avatar initials={user.name.split(" ").map(w => w[0]).join("").slice(0, 2)} size={34} />
              <Btn size="sm" variant="ghost" onClick={() => setUser(null)}>Salir</Btn>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 8, marginLeft: 12 }}>
              <Btn size="sm" variant="ghost" onClick={() => setView("login")}>Entrar</Btn>
              <Btn size="sm" onClick={() => setView("signup")}>Registrarse</Btn>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

// ─── HOME ─────────────────────────────────────────────────────────────────────
const Home = ({ setView }) => (
  <div className="fade-in">
    <div style={{ background: `linear-gradient(160deg, #0d1117 0%, #0f1e0f 60%, #0d1117 100%)`, minHeight: "85vh", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "60px 24px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 50% 50%, rgba(57,211,83,0.06) 0%, transparent 70%)" }} />
      <div style={{ position: "relative", maxWidth: 720 }}>
        <Badge color={COLORS.green}>🎾 Santiago, Chile</Badge>
        <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(52px,8vw,88px)", fontWeight: 800, lineHeight: 1, textTransform: "uppercase", letterSpacing: 2, margin: "20px 0 16px", color: COLORS.text }}>
          Reserva tu<br /><span style={{ color: COLORS.green }}>clase de pádel</span>
        </h1>
        <p style={{ color: COLORS.muted, fontSize: 18, maxWidth: 480, margin: "0 auto 36px", lineHeight: 1.6 }}>Elige tu sede, tu profesor y tu horario. Sin llamadas, sin complicaciones.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Btn size="lg" onClick={() => setView("book")}>Reservar ahora →</Btn>
          <Btn size="lg" variant="ghost" onClick={() => setView("teachers")}>Ver profesores</Btn>
        </div>
        <div style={{ display: "flex", gap: 32, justifyContent: "center", marginTop: 52, flexWrap: "wrap" }}>
          {[["4", "Sedes"], ["12", "Profesores"], ["500+", "Clases al mes"], ["4.8★", "Valoración"]].map(([n, l]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 36, fontWeight: 800, color: COLORS.green }}>{n}</div>
              <div style={{ fontSize: 12, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 1 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 24px" }}>
      <SectionTitle sub="Todo lo que necesitas para jugar">Cómo funciona</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16 }}>
        {[["01", "Elige tu clase", "Selecciona número de alumnos, duración y sede preferida."],
          ["02", "Escoge un profe", "Mira perfiles y valoraciones. Puedes elegir más de uno."],
          ["03", "Confirma horario", "El profesor acepta y listo — recibes todos los detalles."],
          ["04", "A jugar", "El pago se coordina directamente con tu profesor. Después valora tu clase."]].map(([n, t, d]) => (
          <Card key={n}>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 48, fontWeight: 800, color: COLORS.greenFaint, lineHeight: 1, marginBottom: 8 }}>{n}</div>
            <div style={{ fontWeight: 600, marginBottom: 6, fontSize: 15 }}>{t}</div>
            <div style={{ color: COLORS.muted, fontSize: 13, lineHeight: 1.6 }}>{d}</div>
          </Card>
        ))}
      </div>
    </div>
  </div>
);

// ─── LOGIN / SIGNUP ───────────────────────────────────────────────────────────
const AuthPage = ({ mode, setUser, setView }) => {
  const [form, setForm] = useState({ email: "", password: "", name: "", role: "student" });
  const isLogin = mode === "login";
  const handleSubmit = () => {
    if (!form.email) return;
    setUser({ name: form.name || form.email.split("@")[0], email: form.email, role: form.role });
    setView("home");
  };
  return (
    <div className="fade-in" style={{ minHeight: "90vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <Card style={{ width: "100%", maxWidth: 420, padding: 36 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🎾</div>
          <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 28, fontWeight: 800, textTransform: "uppercase" }}>{isLogin ? "Bienvenido de nuevo" : "Crear cuenta"}</h2>
          <p style={{ color: COLORS.muted, fontSize: 13, marginTop: 4 }}>{isLogin ? "Ingresa a tu cuenta" : "Únete a la comunidad PadelPro"}</p>
        </div>
        <button style={{ width: "100%", padding: "11px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.dark, color: COLORS.text, fontSize: 14, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 20, fontFamily: "'Inter', sans-serif" }}>
          <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          Continuar con Google
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <div style={{ flex: 1, height: 1, background: COLORS.border }} />
          <span style={{ color: COLORS.muted, fontSize: 12 }}>o con email</span>
          <div style={{ flex: 1, height: 1, background: COLORS.border }} />
        </div>
        {!isLogin && (
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Tu nombre completo" style={inputStyle} />
        )}
        <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="Email" type="email" style={inputStyle} />
        <input value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Contraseña" type="password" style={inputStyle} />
        {!isLogin && (
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            {["student", "teacher"].map(r => (
              <button key={r} onClick={() => setForm({ ...form, role: r })} style={{ flex: 1, padding: "9px", borderRadius: 8, border: `1px solid ${form.role === r ? COLORS.green : COLORS.border}`, background: form.role === r ? COLORS.greenFaint : "transparent", color: form.role === r ? COLORS.green : COLORS.muted, fontSize: 13, fontWeight: 600, cursor: "pointer", textTransform: "capitalize" }}>{r === "student" ? "👤 Alumno" : "🎾 Profesor"}</button>
            ))}
          </div>
        )}
        <Btn style={{ width: "100%", marginTop: 4 }} size="lg" onClick={handleSubmit}>{isLogin ? "Entrar" : "Crear cuenta"}</Btn>
        <p style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: COLORS.muted }}>
          {isLogin ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
          <button onClick={() => setView(isLogin ? "signup" : "login")} style={{ background: "none", border: "none", color: COLORS.green, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
            {isLogin ? "Regístrate" : "Inicia sesión"}
          </button>
        </p>
      </Card>
    </div>
  );
};
const inputStyle = { display: "block", width: "100%", padding: "10px 14px", background: COLORS.dark, border: `1px solid ${COLORS.border}`, borderRadius: 8, color: COLORS.text, fontSize: 14, fontFamily: "'Inter', sans-serif", marginBottom: 12, outline: "none" };

// ─── TEACHERS PAGE ────────────────────────────────────────────────────────────
const TeachersPage = ({ setView, setBookingData }) => (
  <div className="fade-in" style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px" }}>
    <SectionTitle sub="Conoce a nuestro equipo de profesionales">Nuestros Profesores</SectionTitle>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
      {TEACHERS.map(t => (
        <Card key={t.id} style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 14 }}>
            <Avatar initials={t.avatar} size={52} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>{t.name}</div>
              <Badge>{t.speciality}</Badge>
              <div style={{ marginTop: 6 }}><Stars rating={t.rating} /></div>
              <div style={{ color: COLORS.muted, fontSize: 12, marginTop: 2 }}>{t.reviews} reseñas</div>
            </div>
          </div>
          <p style={{ color: COLORS.muted, fontSize: 13, lineHeight: 1.6, marginBottom: 14 }}>{t.bio}</p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
            {t.schoolIds.map(sid => {
              const s = SCHOOLS.find(s => s.id === sid);
              return s ? <Badge key={sid} color={COLORS.muted}>{s.name.split(" ").slice(-1)[0]}</Badge> : null;
            })}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {t.available
              ? <Btn size="sm" onClick={() => { setBookingData(b => ({ ...b, teachers: [t.id] })); setView("book"); }}>Reservar con {t.name.split(" ")[0]}</Btn>
              : <Badge color={COLORS.muted}>No disponible</Badge>}
          </div>
        </Card>
      ))}
    </div>
  </div>
);

// ─── SCHOOLS PAGE ─────────────────────────────────────────────────────────────
const SchoolsPage = ({ setView, setBookingData }) => (
  <div className="fade-in" style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px" }}>
    <SectionTitle sub="Encuéntranos en toda la ciudad">Nuestras Sedes</SectionTitle>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 16 }}>
      {SCHOOLS.map(s => (
        <Card key={s.id} onClick={() => { setBookingData(b => ({ ...b, school: s.id })); setView("book"); }} style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ height: 120, background: `linear-gradient(135deg, ${COLORS.greenFaint}, ${COLORS.dark})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52 }}>🏟️</div>
          <div style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{s.name}</div>
            <div style={{ color: COLORS.muted, fontSize: 12, marginBottom: 12 }}>📍 {s.address}</div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <Badge>{s.courts} canchas</Badge>
              <Badge color={COLORS.greenDim}>{TEACHERS.filter(t => t.schoolIds.includes(s.id)).length} profes</Badge>
            </div>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

// ─── BOOKING FLOW ─────────────────────────────────────────────────────────────
const BookingFlow = ({ user, setView, bookingData, setBookingData }) => {
  const [step, setStep] = useState(0);
  const [booking, setBooking] = useState({ students: 1, duration: 60, school: bookingData?.school || null, teachers: bookingData?.teachers || [], date: null, slot: null });
  const [submitted, setSubmitted] = useState(false);

  const update = (key, val) => setBooking(b => ({ ...b, [key]: val }));

  const availableTeachers = booking.school
    ? TEACHERS.filter(t => t.schoolIds.includes(booking.school) && t.available)
    : TEACHERS.filter(t => t.available);

  const totalSteps = 6;

  const next = () => setStep(s => Math.min(s + 1, totalSteps - 1));
  const back = () => setStep(s => Math.max(s - 1, 0));

  if (submitted) return <BookingSuccess booking={booking} setView={setView} />;

  const formatDate = (d) => {
    const [y, m, day] = d.split("-");
    const months = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
    return `${parseInt(day)} ${months[parseInt(m) - 1]}`;
  };

  const steps = [
    // Step 0: Students & Duration
    <div key={0} className="slide-up">
      <SectionTitle sub="¿Cuántos alumnos y cuánto tiempo?">Configura tu clase</SectionTitle>
      <div style={{ marginBottom: 28 }}>
        <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: COLORS.muted, marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>Número de alumnos</label>
        <div style={{ display: "flex", gap: 10 }}>
          {[1, 2, 3, 4].map(n => (
            <button key={n} onClick={() => update("students", n)} style={{ width: 56, height: 56, borderRadius: 10, border: `2px solid ${booking.students === n ? COLORS.green : COLORS.border}`, background: booking.students === n ? COLORS.greenFaint : COLORS.dark, color: booking.students === n ? COLORS.green : COLORS.text, fontSize: 20, fontWeight: 700, cursor: "pointer", transition: "all .18s" }}>{n}</button>
          ))}
        </div>
      </div>
      <div style={{ marginBottom: 28 }}>
        <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: COLORS.muted, marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>Duración</label>
        <div style={{ display: "flex", gap: 10 }}>
          {[60, 90].map(d => (
            <button key={d} onClick={() => update("duration", d)} style={{ padding: "14px 28px", borderRadius: 10, border: `2px solid ${booking.duration === d ? COLORS.green : COLORS.border}`, background: booking.duration === d ? COLORS.greenFaint : COLORS.dark, color: booking.duration === d ? COLORS.green : COLORS.text, fontSize: 16, fontWeight: 700, cursor: "pointer", transition: "all .18s" }}>{d} min</button>
          ))}
        </div>
      </div>
    </div>,

    // Step 1: School
    <div key={1} className="slide-up">
      <SectionTitle sub="¿En qué sede quieres practicar?">Elige tu sede</SectionTitle>
      <div style={{ padding: "12px 16px", borderRadius: 8, background: COLORS.greenFaint, border: `1px solid ${COLORS.greenBorder}`, marginBottom: 20, fontSize: 13, color: COLORS.green }}>
        📍 Basado en tu ubicación, te sugerimos <strong>Padel Club Las Condes</strong>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 12 }}>
        {SCHOOLS.map(s => (
          <button key={s.id} onClick={() => update("school", s.id)} style={{ padding: 18, borderRadius: 10, border: `2px solid ${booking.school === s.id ? COLORS.green : COLORS.border}`, background: booking.school === s.id ? COLORS.greenFaint : COLORS.dark, cursor: "pointer", textAlign: "left", transition: "all .18s" }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>🏟️</div>
            <div style={{ fontWeight: 700, fontSize: 14, color: COLORS.text, marginBottom: 2 }}>{s.name}</div>
            <div style={{ fontSize: 11, color: COLORS.muted }}>{s.address}</div>
            {booking.school === s.id && <div style={{ color: COLORS.green, fontSize: 12, marginTop: 6, fontWeight: 600 }}>✓ Seleccionado</div>}
          </button>
        ))}
      </div>
    </div>,

    // Step 2: Teachers
    <div key={2} className="slide-up">
      <SectionTitle sub="Puedes seleccionar más de uno. El primero en confirmar se queda con la clase.">Elige tu(s) profesor(es)</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 12, marginBottom: 16 }}>
        {availableTeachers.map(t => {
          const sel = booking.teachers.includes(t.id);
          return (
            <button key={t.id} onClick={() => update("teachers", sel ? booking.teachers.filter(id => id !== t.id) : [...booking.teachers, t.id])} style={{ padding: 16, borderRadius: 10, border: `2px solid ${sel ? COLORS.green : COLORS.border}`, background: sel ? COLORS.greenFaint : COLORS.dark, cursor: "pointer", textAlign: "left", transition: "all .18s" }}>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <Avatar initials={t.avatar} size={40} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: COLORS.text, fontSize: 14 }}>{t.name}</div>
                  <div style={{ fontSize: 11, color: COLORS.muted, marginBottom: 4 }}>{t.speciality}</div>
                  <Stars rating={t.rating} />
                </div>
                {sel && <span style={{ color: COLORS.green, fontSize: 18 }}>✓</span>}
              </div>
            </button>
          );
        })}
      </div>
      {booking.teachers.length > 1 && <div style={{ padding: "10px 14px", borderRadius: 8, background: "rgba(210,153,34,0.1)", border: "1px solid rgba(210,153,34,0.3)", fontSize: 12, color: COLORS.warning }}>💡 {booking.teachers.length} profesores seleccionados. El primero en aceptar confirma la clase.</div>}
      <div style={{ marginTop: 12 }}>
        <button onClick={() => update("teachers", [])} style={{ background: "none", border: "none", color: COLORS.muted, fontSize: 12, cursor: "pointer", textDecoration: "underline" }}>→ Continuar sin elegir profesor (ver disponibilidad directa)</button>
      </div>
    </div>,

    // Step 3: Date & Time
    <div key={3} className="slide-up">
      <SectionTitle sub="¿Cuándo quieres tu clase?">Elige fecha y hora</SectionTitle>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
        {AVAILABLE_DATES.map(({ date, slots }) => {
          const sel = booking.date === date;
          return (
            <button key={date} onClick={() => update("date", date)} style={{ padding: "10px 16px", borderRadius: 8, border: `2px solid ${sel ? COLORS.green : COLORS.border}`, background: sel ? COLORS.greenFaint : COLORS.dark, color: sel ? COLORS.green : COLORS.text, cursor: "pointer", fontSize: 14, fontWeight: sel ? 700 : 400, transition: "all .18s" }}>
              {formatDate(date)}
              <div style={{ fontSize: 10, color: sel ? COLORS.greenDim : COLORS.muted, marginTop: 2 }}>{slots.length} slots</div>
            </button>
          );
        })}
      </div>
      {booking.date && (
        <div className="fade-in">
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: COLORS.muted, marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>Horarios disponibles</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {AVAILABLE_DATES.find(d => d.date === booking.date)?.slots.map(slot => (
              <button key={slot} onClick={() => update("slot", slot)} style={{ padding: "10px 18px", borderRadius: 8, border: `2px solid ${booking.slot === slot ? COLORS.green : COLORS.border}`, background: booking.slot === slot ? COLORS.greenFaint : COLORS.dark, color: booking.slot === slot ? COLORS.green : COLORS.text, cursor: "pointer", fontSize: 15, fontWeight: 700, transition: "all .18s" }}>{slot}</button>
            ))}
          </div>
        </div>
      )}
    </div>,

    // Step 4: Confirm
    <div key={4} className="slide-up">
      <SectionTitle sub="Revisa los detalles antes de enviar">Confirma tu reserva</SectionTitle>
      <Card style={{ marginBottom: 16 }}>
        {[
          ["👥 Alumnos", `${booking.students} alumno${booking.students > 1 ? "s" : ""}`],
          ["⏱️ Duración", `${booking.duration} minutos`],
          ["🏟️ Sede", SCHOOLS.find(s => s.id === booking.school)?.name || "—"],
          ["🎾 Profesor(es)", booking.teachers.length ? booking.teachers.map(id => TEACHERS.find(t => t.id === id)?.name).join(", ") : "Sin preferencia"],
          ["📅 Fecha", booking.date ? `${formatDate(booking.date)} a las ${booking.slot}` : "—"],
        ].map(([label, value]) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${COLORS.border}` }}>
            <span style={{ fontSize: 13, color: COLORS.muted }}>{label}</span>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{value}</span>
          </div>
        ))}
      </Card>
      <Card style={{ background: COLORS.greenFaint, border: `1px solid ${COLORS.greenBorder}` }}>
        <p style={{ fontSize: 13, color: COLORS.green, lineHeight: 1.6 }}>
          💳 <strong>Pago:</strong> El pago se coordina directamente con tu profesor al inicio de la clase.<br />
          📱 Tu profesor recibirá una notificación inmediata y tiene 2 horas para confirmar.
        </p>
      </Card>
    </div>,
  ];

  const canProceed = [
    true,
    !!booking.school,
    true,
    !!(booking.date && booking.slot),
    true,
  ][step];

  return (
    <div className="fade-in" style={{ maxWidth: 700, margin: "0 auto", padding: "48px 24px" }}>
      <StepIndicator current={step} total={totalSteps - 1} />
      {!user && (
        <div style={{ padding: "12px 16px", borderRadius: 8, background: "rgba(248,81,73,0.1)", border: "1px solid rgba(248,81,73,0.3)", marginBottom: 20, fontSize: 13, color: COLORS.danger }}>
          ⚠️ <button onClick={() => setView("login")} style={{ background: "none", border: "none", color: COLORS.danger, cursor: "pointer", textDecoration: "underline", fontSize: 13 }}>Inicia sesión</button> para guardar tu reserva.
        </div>
      )}
      {steps[step]}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 28 }}>
        <Btn variant="ghost" onClick={step === 0 ? () => setView("home") : back}>← {step === 0 ? "Volver" : "Anterior"}</Btn>
        {step < steps.length - 1
          ? <Btn onClick={next} disabled={!canProceed}>Siguiente →</Btn>
          : <Btn onClick={() => setSubmitted(true)}>🎾 Confirmar reserva</Btn>
        }
      </div>
    </div>
  );
};

// ─── BOOKING SUCCESS ──────────────────────────────────────────────────────────
const BookingSuccess = ({ booking, setView }) => {
  const teacher = TEACHERS.find(t => t.id === booking.teachers[0]);
  const school = SCHOOLS.find(s => s.id === booking.school);
  const whatsappMsg = encodeURIComponent(`Hola! Tengo una nueva reserva de clase de pádel. Fecha: ${booking.date} ${booking.slot}. Duración: ${booking.duration} min. ${booking.students} alumno(s). Por favor confirma.`);
  return (
    <div className="fade-in" style={{ maxWidth: 600, margin: "0 auto", padding: "48px 24px", textAlign: "center" }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🎾</div>
      <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 40, fontWeight: 800, textTransform: "uppercase", marginBottom: 8 }}>
        ¡Solicitud enviada!
      </h2>
      <p style={{ color: COLORS.muted, marginBottom: 28, lineHeight: 1.6 }}>Tu profesor ha recibido una notificación y tiene 2 horas para confirmar. También le hemos enviado un mensaje por WhatsApp.</p>
      <Card style={{ textAlign: "left", marginBottom: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 14, textTransform: "uppercase", letterSpacing: 1, color: COLORS.muted }}>Resumen de tu clase</h3>
        {[
          ["📅 Cuándo", `${booking.date} a las ${booking.slot}`],
          ["⏱️ Duración", `${booking.duration} minutos`],
          ["👥 Alumnos", `${booking.students}`],
          ["🏟️ Sede", school?.name],
          ["🎾 Profesor", teacher?.name || "Primer disponible"],
        ].map(([l, v]) => (
          <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${COLORS.border}` }}>
            <span style={{ color: COLORS.muted, fontSize: 13 }}>{l}</span>
            <span style={{ fontWeight: 600, fontSize: 13 }}>{v}</span>
          </div>
        ))}
      </Card>
      <Card style={{ background: COLORS.greenFaint, border: `1px solid ${COLORS.greenBorder}`, textAlign: "left", marginBottom: 24 }}>
        <h3 style={{ color: COLORS.green, fontWeight: 700, marginBottom: 10, fontSize: 14 }}>🎒 ¿Qué traer?</h3>
        {["Ropa deportiva cómoda", "Zapatillas de pádel (no running)", "Agua — ¡fundamental!", "El pago en efectivo para el profe"].map(item => (
          <div key={item} style={{ fontSize: 13, color: COLORS.muted, padding: "4px 0" }}>→ {item}</div>
        ))}
      </Card>
      <div style={{ padding: "14px 18px", borderRadius: 8, background: "rgba(210,153,34,0.1)", border: "1px solid rgba(210,153,34,0.3)", fontSize: 13, color: COLORS.warning, marginBottom: 24, textAlign: "left" }}>
        💳 <strong>Recuerda:</strong> El pago se realiza directamente con tu profesor al comenzar la clase.
      </div>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <Btn onClick={() => setView("home")}>← Volver al inicio</Btn>
        <a href={`https://api.whatsapp.com/send?phone=56990926278&text=${whatsappMsg}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
          <Btn variant="secondary">💬 WhatsApp profe</Btn>
        </a>
      </div>
    </div>
  );
};

// ─── TEACHER DASHBOARD ────────────────────────────────────────────────────────
const TeacherDashboard = ({ user }) => {
  const [tab, setTab] = useState("pending");
  const [classes, setClasses] = useState([
    { id: 1, student: "Ana López", date: "2026-03-28", slot: "09:00", duration: 60, students: 2, school: SCHOOLS[0], status: "pending" },
    { id: 2, student: "Roberto Silva", date: "2026-03-29", slot: "11:00", duration: 90, students: 1, school: SCHOOLS[1], status: "pending" },
    { id: 3, student: "María Fernández", date: "2026-03-30", slot: "15:30", duration: 60, students: 3, school: SCHOOLS[0], status: "confirmed" },
    { id: 4, student: "Pablo Moreno", date: "2026-03-25", slot: "10:00", duration: 60, students: 1, school: SCHOOLS[2], status: "done" },
  ]);
  const [reviews, setReviews] = useState([
    { student: "María Fernández", rating: 5, comment: "Excelente clase, muy buen profe!", date: "2026-03-22" },
    { student: "Juan Torres", rating: 4, comment: "Muy buena técnica, volvería.", date: "2026-03-18" },
  ]);

  const act = (id, status) => setClasses(cs => cs.map(c => c.id === id ? { ...c, status } : c));
  const filtered = classes.filter(c => tab === "all" ? true : c.status === tab);
  const statusColors = { pending: COLORS.warning, confirmed: COLORS.green, rejected: COLORS.danger, done: COLORS.muted };

  return (
    <div className="fade-in" style={{ maxWidth: 1000, margin: "0 auto", padding: "48px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 36, fontWeight: 800, textTransform: "uppercase" }}>Mi Panel</h1>
          <p style={{ color: COLORS.muted }}>Bienvenido, {user?.name}</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {[["Pendientes", classes.filter(c => c.status === "pending").length, COLORS.warning],
            ["Confirmadas", classes.filter(c => c.status === "confirmed").length, COLORS.green],
            ["Realizadas", classes.filter(c => c.status === "done").length, COLORS.muted]].map(([l, n, col]) => (
            <div key={l} style={{ textAlign: "center", padding: "12px 16px", borderRadius: 8, border: `1px solid ${col}44`, background: `${col}11` }}>
              <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 28, fontWeight: 800, color: col }}>{n}</div>
              <div style={{ fontSize: 11, color: COLORS.muted }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 4, marginBottom: 20, borderBottom: `1px solid ${COLORS.border}`, paddingBottom: 0 }}>
        {[["pending", "Pendientes"], ["confirmed", "Confirmadas"], ["done", "Realizadas"], ["all", "Todas"]].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} style={{ padding: "10px 16px", background: "none", border: "none", color: tab === v ? COLORS.green : COLORS.muted, fontWeight: tab === v ? 700 : 400, cursor: "pointer", borderBottom: `2px solid ${tab === v ? COLORS.green : "transparent"}`, fontSize: 14, marginBottom: -1, fontFamily: "'Inter',sans-serif" }}>{l}</button>
        ))}
      </div>
      <div style={{ display: "grid", gap: 12, marginBottom: 36 }}>
        {filtered.length === 0 && <div style={{ textAlign: "center", padding: 40, color: COLORS.muted }}>No hay clases en esta categoría.</div>}
        {filtered.map(c => (
          <Card key={c.id} style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <Avatar initials={c.student.split(" ").map(w => w[0]).join("")} size={36} color={COLORS.greenDim} />
                  <div>
                    <div style={{ fontWeight: 700 }}>{c.student}</div>
                    <div style={{ fontSize: 12, color: COLORS.muted }}>{c.school.name}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <Badge color={COLORS.muted}>📅 {c.date} {c.slot}</Badge>
                  <Badge color={COLORS.muted}>⏱ {c.duration}min</Badge>
                  <Badge color={COLORS.muted}>👥 {c.students} alumno{c.students > 1 ? "s" : ""}</Badge>
                  <Badge color={statusColors[c.status]}>{c.status === "pending" ? "Pendiente" : c.status === "confirmed" ? "Confirmada" : c.status === "done" ? "Realizada" : "Rechazada"}</Badge>
                </div>
              </div>
              {c.status === "pending" && (
                <div style={{ display: "flex", gap: 8 }}>
                  <Btn size="sm" onClick={() => act(c.id, "confirmed")}>✓ Aceptar</Btn>
                  <Btn size="sm" variant="danger" onClick={() => act(c.id, "rejected")}>✗ Rechazar</Btn>
                  <a href={`https://api.whatsapp.com/send?phone=56900000000&text=${encodeURIComponent(`Hola ${c.student}! Confirmo tu clase el ${c.date} a las ${c.slot}.`)}`} target="_blank" rel="noopener noreferrer">
                    <Btn size="sm" variant="ghost">💬 WhatsApp</Btn>
                  </a>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
      <SectionTitle sub="Lo que dicen tus alumnos">Mis Reseñas</SectionTitle>
      <div style={{ display: "grid", gap: 12 }}>
        {reviews.map((r, i) => (
          <Card key={i}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>{r.student}</div>
                <Stars rating={r.rating} />
                <p style={{ color: COLORS.muted, fontSize: 13, marginTop: 6 }}>{r.comment}</p>
              </div>
              <span style={{ color: COLORS.muted, fontSize: 12 }}>{r.date}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// ─── REVIEW FORM ──────────────────────────────────────────────────────────────
const ReviewModal = ({ onClose }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);
  if (done) return (
    <div style={overlayStyle}>
      <Card style={{ maxWidth: 400, width: "90%", textAlign: "center", padding: 40 }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>⭐</div>
        <h3 style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 28, fontWeight: 800, marginBottom: 8 }}>¡Gracias por tu reseña!</h3>
        <p style={{ color: COLORS.muted, marginBottom: 20 }}>Tu opinión ayuda a otros alumnos.</p>
        <Btn onClick={onClose}>Cerrar</Btn>
      </Card>
    </div>
  );
  return (
    <div style={overlayStyle}>
      <Card style={{ maxWidth: 440, width: "90%", padding: 32 }}>
        <h3 style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 28, fontWeight: 800, marginBottom: 4 }}>Valorar mi clase</h3>
        <p style={{ color: COLORS.muted, fontSize: 13, marginBottom: 20 }}>¿Cómo fue tu experiencia?</p>
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {[1,2,3,4,5].map(n => (
            <button key={n} onClick={() => setRating(n)} style={{ background: "none", border: "none", fontSize: 32, cursor: "pointer", color: n <= rating ? COLORS.warning : COLORS.border, transition: "transform .1s" }}
              onMouseEnter={e => e.target.style.transform = "scale(1.2)"} onMouseLeave={e => e.target.style.transform = "none"}>★</button>
          ))}
        </div>
        <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Cuéntanos cómo fue la clase..." rows={3} style={{ ...inputStyle, resize: "none", marginBottom: 16 }} />
        <div style={{ display: "flex", gap: 8 }}>
          <Btn onClick={() => setDone(true)} disabled={!rating}>Enviar reseña</Btn>
          <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
        </div>
      </Card>
    </div>
  );
};
const overlayStyle = { position: "fixed", inset: 0, background: "rgba(0,0,0,.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(4px)" };

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("home");
  const [user, setUser] = useState(null);
  const [bookingData, setBookingData] = useState({});
  const [showReview, setShowReview] = useState(false);

  const views = {
    home: <Home setView={setView} />,
    login: <AuthPage mode="login" setUser={setUser} setView={setView} />,
    signup: <AuthPage mode="signup" setUser={setUser} setView={setView} />,
    book: <BookingFlow user={user} setView={setView} bookingData={bookingData} setBookingData={setBookingData} />,
    teachers: <TeachersPage setView={setView} setBookingData={setBookingData} />,
    schools: <SchoolsPage setView={setView} setBookingData={setBookingData} />,
    "teacher-dashboard": <TeacherDashboard user={user} />,
  };

  return (
    <>
      <style>{gStyles}</style>
      <Navbar view={view} setView={setView} user={user} setUser={setUser} />
      <main>{views[view] || views["home"]}</main>
      {user && view !== "teacher-dashboard" && (
        <button onClick={() => setShowReview(true)} style={{ position: "fixed", bottom: 24, right: 24, background: COLORS.green, color: COLORS.dark, border: "none", borderRadius: 50, width: 56, height: 56, fontSize: 22, cursor: "pointer", boxShadow: "0 4px 20px rgba(57,211,83,0.4)", zIndex: 50 }}>⭐</button>
      )}
      {showReview && <ReviewModal onClose={() => setShowReview(false)} />}
    </>
  );
}
