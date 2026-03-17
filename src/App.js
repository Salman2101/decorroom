import { useState, useEffect } from "react";
import { db } from "./firebase";
import {
  collection, doc, onSnapshot,
  setDoc, deleteDoc, writeBatch
} from "firebase/firestore";

const WHATSAPP_NUMBER = "916395143047";

const DEFAULT_SECTIONS = [
  {
    id: "mehndi", name: "Mehndi", emoji: "🌿", order: 0,
    packages: [
      { id: "m1", name: "Basic Mehndi Decor", price: 8000, description: "Floral rangoli, marigold strings, green drapes, earthen lamps", images: ["https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=600&q=80","https://images.unsplash.com/photo-1601042879364-f3947d3f9c16?w=600&q=80"] },
      { id: "m2", name: "Premium Mehndi Setup", price: 18000, description: "Full mandap, floral backdrop, fairy lights, traditional props", images: ["https://images.unsplash.com/photo-1601042879364-f3947d3f9c16?w=600&q=80","https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&q=80"] },
      { id: "m3", name: "Grand Mehndi Fiesta", price: 35000, description: "Bohemian tent, floral archway, photo booth, full stage setup", images: ["https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&q=80"] },
    ]
  },
  {
    id: "haldi", name: "Haldi", emoji: "🌼", order: 1,
    packages: [
      { id: "h1", name: "Simple Haldi Decor", price: 6000, description: "Marigold flowers, turmeric pots, banana leaf styling", images: ["https://images.unsplash.com/photo-1585128792020-803d29415281?w=600&q=80","https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=600&q=80"] },
      { id: "h2", name: "Floral Haldi Theme", price: 15000, description: "Sunflower stage, yellow drapes, folk art props, fairy lights", images: ["https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=600&q=80","https://images.unsplash.com/photo-1561049501-e1f96bdd98fd?w=600&q=80"] },
      { id: "h3", name: "Luxury Haldi Experience", price: 28000, description: "Full floral stage, swing, photo zone, folk performers decor", images: ["https://images.unsplash.com/photo-1561049501-e1f96bdd98fd?w=600&q=80"] },
    ]
  },
  {
    id: "party", name: "Party", emoji: "🎉", order: 2,
    packages: [
      { id: "p1", name: "Birthday Bash", price: 5000, description: "Balloon arch, theme backdrop, table setup, LED lights", images: ["https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&q=80","https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=600&q=80"] },
      { id: "p2", name: "Theme Party Decor", price: 12000, description: "Custom theme setup, props, photobooth, centrepieces", images: ["https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=600&q=80","https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=80"] },
      { id: "p3", name: "Grand Celebration", price: 25000, description: "Full venue styling, stage, floral ceiling, ambiance lighting", images: ["https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=80"] },
    ]
  },
  {
    id: "marriage", name: "Marriage", emoji: "💍", order: 3,
    packages: [
      { id: "w1", name: "Classic Wedding Decor", price: 50000, description: "Stage, mandap, floral arch, table arrangements, lighting", images: ["https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80","https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=600&q=80"] },
      { id: "w2", name: "Royal Wedding Setup", price: 120000, description: "Grand mandap, floral ceiling, walkway, full venue decor", images: ["https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=600&q=80","https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&q=80"] },
      { id: "w3", name: "Destination Wedding Experience", price: 250000, description: "Luxury full-venue styling, international decor themes, premium flowers", images: ["https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&q=80"] },
    ]
  }
];

const G = "#43A047";
const GL = "#E8F5E9";
const GD = "#388E3C";

const fmtPrice = (p) => `₹${Number(p).toLocaleString("en-IN")}`;
const openWA = (msg = "") => {
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg || "Hello! I want to enquire about your decoration services.")}`, "_blank");
};

const WAIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

/* ─── Lightbox ─────────────────────────────────────── */
function Lightbox({ images, startIndex, onClose }) {
  const [idx, setIdx] = useState(startIndex);
  const prev = () => setIdx(i => (i - 1 + images.length) % images.length);
  const next = () => setIdx(i => (i + 1) % images.length);

  useEffect(() => {
    const fn = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  });

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.95)", zIndex: 9999, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div onClick={e => e.stopPropagation()} style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>{idx + 1} / {images.length}</div>
        <button onClick={onClose} style={{ background: "rgba(255,255,255,0.12)", border: "none", color: "#fff", borderRadius: "50%", width: 36, height: 36, cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
      </div>
      <img onClick={e => e.stopPropagation()} src={images[idx]} alt="" style={{ maxWidth: "92vw", maxHeight: "78vh", objectFit: "contain", borderRadius: 10 }} />
      {images.length > 1 && (
        <>
          <button onClick={e => { e.stopPropagation(); prev(); }} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", borderRadius: "50%", width: 44, height: 44, cursor: "pointer", fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
          <button onClick={e => { e.stopPropagation(); next(); }} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", borderRadius: "50%", width: 44, height: 44, cursor: "pointer", fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>›</button>
        </>
      )}
      {images.length > 1 && (
        <div onClick={e => e.stopPropagation()} style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "12px 16px 16px", display: "flex", gap: 8, overflowX: "auto", justifyContent: "center", background: "linear-gradient(to top, rgba(0,0,0,0.6), transparent)" }}>
          {images.map((img, i) => (
            <img key={i} src={img} alt="" onClick={() => setIdx(i)} style={{ width: 54, height: 42, objectFit: "cover", borderRadius: 6, cursor: "pointer", border: i === idx ? `2px solid ${G}` : "2px solid transparent", opacity: i === idx ? 1 : 0.5, transition: "all 0.2s", flexShrink: 0 }} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Gallery ──────────────────────────────────────── */
function Gallery({ images, onOpenLightbox }) {
  const [idx, setIdx] = useState(0);
  if (!images || images.length === 0) return (
    <div style={{ height: 210, background: GL, display: "flex", alignItems: "center", justifyContent: "center", color: "#aaa", fontSize: 13, flexDirection: "column", gap: 6 }}>
      <span style={{ fontSize: 28 }}>🖼️</span><span>No images added</span>
    </div>
  );
  return (
    <div style={{ position: "relative", height: 210, overflow: "hidden", cursor: "zoom-in" }} onClick={() => onOpenLightbox(idx)}>
      <img src={images[idx]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.45))" }} />
      {images.length > 1 && (
        <>
          <button onClick={e => { e.stopPropagation(); setIdx(i => (i - 1 + images.length) % images.length); }} style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", background: "rgba(0,0,0,0.38)", border: "none", color: "#fff", borderRadius: "50%", width: 30, height: 30, cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
          <button onClick={e => { e.stopPropagation(); setIdx(i => (i + 1) % images.length); }} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "rgba(0,0,0,0.38)", border: "none", color: "#fff", borderRadius: "50%", width: 30, height: 30, cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>›</button>
          <div style={{ position: "absolute", bottom: 10, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 4 }}>
            {images.map((_, i) => <div key={i} onClick={e => { e.stopPropagation(); setIdx(i); }} style={{ width: i === idx ? 16 : 5, height: 5, borderRadius: 3, background: i === idx ? G : "rgba(255,255,255,0.5)", transition: "all 0.3s", cursor: "pointer" }} />)}
          </div>
        </>
      )}
      <div style={{ position: "absolute", top: 9, right: 9, background: "rgba(0,0,0,0.42)", color: "#fff", fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 8 }}>{idx + 1}/{images.length}</div>
      <div style={{ position: "absolute", bottom: 10, right: 10, background: "rgba(0,0,0,0.38)", color: "rgba(255,255,255,0.8)", fontSize: 9, padding: "2px 7px", borderRadius: 6 }}>tap to zoom</div>
    </div>
  );
}

/* ─── Package Card ─────────────────────────────────── */
function PackageCard({ pkg, sectionName }) {
  const [lightbox, setLightbox] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  return (
    <>
      <div style={{ background: "#fff", borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 14px rgba(0,0,0,0.07)", border: "1px solid #f0f0f0", transition: "transform 0.3s, box-shadow 0.3s" }}
        onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 10px 30px rgba(0,0,0,0.11)"; }}
        onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 14px rgba(0,0,0,0.07)"; }}>
        <Gallery images={pkg.images} onOpenLightbox={(i) => { setLightboxIdx(i); setLightbox(true); }} />
        <div style={{ padding: "12px 14px 14px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, marginBottom: 5 }}>
            <div style={{ fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 16, color: "#1a1a1a", lineHeight: 1.3 }}>{pkg.name}</div>
            <div style={{ background: GL, color: GD, borderRadius: 10, padding: "2px 9px", fontSize: 10, fontWeight: 700, whiteSpace: "nowrap", marginTop: 2, flexShrink: 0 }}>{sectionName}</div>
          </div>
          <div style={{ fontSize: 13, color: "#888", lineHeight: 1.6, marginBottom: 10 }}>{pkg.description}</div>
          <div style={{ height: 1, background: "#f0f0f0", marginBottom: 10 }} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <div>
              <div style={{ fontSize: 10, color: "#bbb", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 2 }}>Starting from</div>
              <div style={{ fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 24, color: G, lineHeight: 1 }}>{fmtPrice(pkg.price)}</div>
            </div>
            <button onClick={() => openWA(`Hi! I'm interested in the "${pkg.name}" package (${sectionName}). Please share more details.`)}
              style={{ background: "#fff", color: "#25D366", border: "2px solid #25D366", borderRadius: 22, padding: "9px 14px", cursor: "pointer", fontWeight: 700, fontSize: 12, display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
              <WAIcon size={13} /> Enquire
            </button>
          </div>
        </div>
      </div>
      {lightbox && <Lightbox images={pkg.images} startIndex={lightboxIdx} onClose={() => setLightbox(false)} />}
    </>
  );
}

/* ─── Image Manager ────────────────────────────────── */
function ImageManager({ images = [], onChange }) {
  const [urlInput, setUrlInput] = useState("");
  const [preview, setPreview] = useState(null);

  const addUrl = () => {
    const url = urlInput.trim();
    if (!url) return;
    onChange([...images, url]);
    setUrlInput("");
  };

  return (
    <div>
      <div style={{ fontSize: 12, color: "#555", fontWeight: 700, marginBottom: 8 }}>Photos ({images.length})</div>
      <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
        <input value={urlInput} onChange={e => setUrlInput(e.target.value)} onKeyDown={e => e.key === "Enter" && addUrl()}
          placeholder="Paste image URL and press Add"
          style={{ flex: 1, padding: "9px 11px", border: "1.5px solid #e0e0e0", borderRadius: 9, fontSize: 13, outline: "none", minWidth: 0 }} />
        <button onClick={addUrl} style={{ background: G, color: "#fff", border: "none", borderRadius: 9, padding: "9px 14px", cursor: "pointer", fontWeight: 700, fontSize: 13, whiteSpace: "nowrap", flexShrink: 0 }}>Add</button>
      </div>
      {images.length > 0 ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))", gap: 8, marginBottom: 8 }}>
          {images.map((img, i) => (
            <div key={i} style={{ position: "relative", borderRadius: 8, overflow: "hidden", aspectRatio: "1", border: `2px solid ${i === 0 ? G : "#e0e0e0"}` }}>
              <img src={img} alt="" onClick={() => setPreview(i)} style={{ width: "100%", height: "100%", objectFit: "cover", cursor: "zoom-in", display: "block" }} />
              {i === 0 && <div style={{ position: "absolute", top: 3, left: 3, background: G, color: "#fff", fontSize: 8, fontWeight: 700, padding: "1px 5px", borderRadius: 4 }}>COVER</div>}
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, display: "flex", background: "rgba(0,0,0,0.55)", padding: "3px 2px", gap: 1 }}>
                <button onClick={() => { const a = [...images]; if (i > 0) { [a[i], a[i-1]] = [a[i-1], a[i]]; onChange(a); } }} disabled={i === 0} style={{ flex: 1, background: "transparent", border: "none", color: i === 0 ? "rgba(255,255,255,0.25)" : "#fff", cursor: i === 0 ? "default" : "pointer", fontSize: 12 }}>‹</button>
                <button onClick={() => onChange(images.filter((_, j) => j !== i))} style={{ flex: 1, background: "transparent", border: "none", color: "#ff6b6b", cursor: "pointer", fontSize: 12 }}>✕</button>
                <button onClick={() => { const a = [...images]; if (i < a.length - 1) { [a[i], a[i+1]] = [a[i+1], a[i]]; onChange(a); } }} disabled={i === images.length - 1} style={{ flex: 1, background: "transparent", border: "none", color: i === images.length - 1 ? "rgba(255,255,255,0.25)" : "#fff", cursor: i === images.length - 1 ? "default" : "pointer", fontSize: 12 }}>›</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ background: GL, borderRadius: 9, padding: "16px", textAlign: "center", color: "#aaa", fontSize: 12, border: "2px dashed #c8e6c9" }}>No photos yet — paste a URL above</div>
      )}
      <div style={{ fontSize: 11, color: "#aaa", marginTop: 4 }}>First image = cover · Tap to preview · Arrows to reorder</div>
      {preview !== null && (
        <div onClick={() => setPreview(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.92)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <img src={images[preview]} alt="" onClick={e => e.stopPropagation()} style={{ maxWidth: "90vw", maxHeight: "80vh", objectFit: "contain", borderRadius: 10 }} />
          <button onClick={() => setPreview(null)} style={{ position: "absolute", top: 14, right: 14, background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", borderRadius: "50%", width: 36, height: 36, cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
        </div>
      )}
    </div>
  );
}

/* ─── Admin Panel ──────────────────────────────────── */
function AdminPanel({ sections, onClose }) {
  const [activeId, setActiveId] = useState(sections[0]?.id || null);
  const [editingPkg, setEditingPkg] = useState(null);
  const [showAddSec, setShowAddSec] = useState(false);
  const [newSec, setNewSec] = useState({ name: "", emoji: "✨" });
  const [saving, setSaving] = useState(false);

  const sec = sections.find(s => s.id === activeId);

  /* Save section + packages to Firestore */
  const saveSectionToDb = async (section) => {
    await setDoc(doc(db, "sections", section.id), {
      id: section.id, name: section.name, emoji: section.emoji, order: section.order ?? 0,
      packages: section.packages || []
    });
  };

  const savePkg = async () => {
    if (!editingPkg?.name?.trim()) return;
    setSaving(true);
    const updatedSec = {
      ...sec,
      packages: editingPkg.id && sec.packages.find(p => p.id === editingPkg.id)
        ? sec.packages.map(p => p.id === editingPkg.id ? editingPkg : p)
        : [...sec.packages, { ...editingPkg, id: `pkg_${Date.now()}` }]
    };
    await saveSectionToDb(updatedSec);
    setEditingPkg(null);
    setSaving(false);
  };

  const deletePkg = async (pid) => {
    setSaving(true);
    const updatedSec = { ...sec, packages: sec.packages.filter(p => p.id !== pid) };
    await saveSectionToDb(updatedSec);
    setSaving(false);
  };

  const deleteSec = async () => {
    if (!window.confirm(`Delete "${sec.name}" and all its packages?`)) return;
    setSaving(true);
    await deleteDoc(doc(db, "sections", sec.id));
    setActiveId(sections.find(s => s.id !== sec.id)?.id || null);
    setSaving(false);
  };

  const addSec = async () => {
    if (!newSec.name.trim()) return;
    setSaving(true);
    const id = `sec_${Date.now()}`;
    const ns = { id, name: newSec.name, emoji: newSec.emoji, order: sections.length, packages: [] };
    await setDoc(doc(db, "sections", id), ns);
    setActiveId(id);
    setShowAddSec(false);
    setNewSec({ name: "", emoji: "✨" });
    setSaving(false);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "0.5rem" }}>
      <div style={{ background: "#fff", borderRadius: 18, width: "100%", maxWidth: 860, maxHeight: "96vh", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 24px 60px rgba(0,0,0,0.25)" }}>

        {/* Header */}
        <div style={{ background: G, padding: "13px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ color: "#fff", fontWeight: 700, fontSize: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <span>⚙️</span> Admin Dashboard
            {saving && <span style={{ fontSize: 12, background: "rgba(255,255,255,0.2)", borderRadius: 10, padding: "2px 10px" }}>Saving...</span>}
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>✕ Close</button>
        </div>

        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          {/* Sidebar */}
          <div style={{ width: 160, background: "#f9fdf9", borderRight: "1px solid #e8f5e9", display: "flex", flexDirection: "column", flexShrink: 0 }}>
            <div style={{ padding: "10px 10px 4px", fontSize: 10, fontWeight: 700, color: "#aaa", textTransform: "uppercase", letterSpacing: 1 }}>Sections</div>
            <div style={{ flex: 1, overflowY: "auto" }}>
              {sections.map(s => (
                <div key={s.id} onClick={() => { setActiveId(s.id); setEditingPkg(null); setShowAddSec(false); }}
                  style={{ padding: "10px", cursor: "pointer", display: "flex", alignItems: "center", gap: 7, background: s.id === activeId ? GL : "transparent", borderLeft: s.id === activeId ? `3px solid ${G}` : "3px solid transparent" }}>
                  <span style={{ fontSize: 16 }}>{s.emoji}</span>
                  <span style={{ fontSize: 13, fontWeight: s.id === activeId ? 700 : 400, color: s.id === activeId ? GD : "#555" }}>{s.name}</span>
                </div>
              ))}
            </div>
            <div style={{ padding: "8px 10px" }}>
              <button onClick={() => { setShowAddSec(true); setEditingPkg(null); }} style={{ width: "100%", background: G, color: "#fff", border: "none", borderRadius: 8, padding: "8px", fontSize: 12, cursor: "pointer", fontWeight: 700 }}>+ Add Section</button>
            </div>
          </div>

          {/* Main */}
          <div style={{ flex: 1, overflowY: "auto", padding: "14px" }}>

            {showAddSec && (
              <div style={{ background: GL, borderRadius: 12, padding: "14px", marginBottom: 14, border: `1px solid ${G}33` }}>
                <div style={{ fontWeight: 700, color: GD, marginBottom: 12, fontSize: 14 }}>New Section</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 80px", gap: 8, marginBottom: 10 }}>
                  <div>
                    <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 3 }}>Section Name</label>
                    <input value={newSec.name} onChange={e => setNewSec(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Sangeet"
                      style={{ width: "100%", padding: "9px 11px", border: "1.5px solid #c8e6c9", borderRadius: 8, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 3 }}>Emoji</label>
                    <input value={newSec.emoji} onChange={e => setNewSec(p => ({ ...p, emoji: e.target.value }))}
                      style={{ width: "100%", padding: "9px 8px", border: "1.5px solid #c8e6c9", borderRadius: 8, fontSize: 20, outline: "none", textAlign: "center", boxSizing: "border-box" }} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={addSec} style={{ background: G, color: "#fff", border: "none", borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontWeight: 700 }}>Create</button>
                  <button onClick={() => setShowAddSec(false)} style={{ background: "#f0f0f0", color: "#555", border: "none", borderRadius: 8, padding: "9px 16px", cursor: "pointer" }}>Cancel</button>
                </div>
              </div>
            )}

            {sec && !showAddSec && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
                  <div style={{ fontWeight: 700, color: "#1a1a1a", fontSize: 16, display: "flex", alignItems: "center", gap: 7 }}>
                    <span style={{ fontSize: 20 }}>{sec.emoji}</span> {sec.name}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setEditingPkg({ id: null, name: "", price: "", description: "", images: [] })}
                      style={{ background: G, color: "#fff", border: "none", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontWeight: 700, fontSize: 12 }}>+ Add Package</button>
                    <button onClick={deleteSec} style={{ background: "#fee2e2", color: "#c0392b", border: "none", borderRadius: 8, padding: "7px 12px", cursor: "pointer", fontWeight: 700, fontSize: 12 }}>Delete Section</button>
                  </div>
                </div>

                {editingPkg && (
                  <div style={{ background: "#fafafa", border: "1.5px solid #e0e0e0", borderRadius: 12, padding: "14px", marginBottom: 14 }}>
                    <div style={{ fontWeight: 700, color: GD, marginBottom: 12, fontSize: 14 }}>{editingPkg.id ? "Edit Package" : "New Package"}</div>
                    <div style={{ display: "grid", gap: 10 }}>
                      <div>
                        <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 3 }}>Package Name *</label>
                        <input value={editingPkg.name} onChange={e => setEditingPkg(p => ({ ...p, name: e.target.value }))}
                          style={{ width: "100%", padding: "9px 11px", border: "1.5px solid #e0e0e0", borderRadius: 8, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 3 }}>Price (₹) *</label>
                        <input type="number" value={editingPkg.price} onChange={e => setEditingPkg(p => ({ ...p, price: e.target.value }))}
                          style={{ width: "100%", padding: "9px 11px", border: "1.5px solid #e0e0e0", borderRadius: 8, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, color: "#666", display: "block", marginBottom: 3 }}>Description</label>
                        <textarea value={editingPkg.description} onChange={e => setEditingPkg(p => ({ ...p, description: e.target.value }))} rows={2}
                          style={{ width: "100%", padding: "9px 11px", border: "1.5px solid #e0e0e0", borderRadius: 8, fontSize: 14, outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }} />
                      </div>
                      <div style={{ border: "1.5px solid #e0e0e0", borderRadius: 10, padding: "12px", background: "#fff" }}>
                        <ImageManager images={editingPkg.images || []} onChange={imgs => setEditingPkg(p => ({ ...p, images: imgs }))} />
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                      <button onClick={savePkg} disabled={saving} style={{ background: G, color: "#fff", border: "none", borderRadius: 8, padding: "9px 20px", cursor: "pointer", fontWeight: 700, opacity: saving ? 0.7 : 1 }}>{saving ? "Saving..." : "Save Package"}</button>
                      <button onClick={() => setEditingPkg(null)} style={{ background: "#f0f0f0", color: "#555", border: "none", borderRadius: 8, padding: "9px 16px", cursor: "pointer" }}>Cancel</button>
                    </div>
                  </div>
                )}

                <div style={{ display: "grid", gap: 10 }}>
                  {sec.packages.length === 0 && !editingPkg && (
                    <div style={{ textAlign: "center", padding: "2rem", color: "#ccc", background: GL, borderRadius: 12, border: "2px dashed #c8e6c9", fontSize: 13 }}>No packages yet — click "+ Add Package"</div>
                  )}
                  {sec.packages.map(pkg => (
                    <div key={pkg.id} style={{ background: "#fff", border: "1px solid #e8f5e9", borderRadius: 12, padding: "10px 12px", display: "flex", gap: 10, alignItems: "center" }}>
                      {pkg.images?.[0]
                        ? <img src={pkg.images[0]} alt="" style={{ width: 58, height: 48, borderRadius: 8, objectFit: "cover", flexShrink: 0, border: "1px solid #e0e0e0" }} />
                        : <div style={{ width: 58, height: 48, borderRadius: 8, background: GL, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🖼️</div>
                      }
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, color: "#1a1a1a", fontSize: 14 }}>{pkg.name}</div>
                        <div style={{ color: "#aaa", fontSize: 11, marginTop: 2 }}>{pkg.images?.length || 0} photo{pkg.images?.length !== 1 ? "s" : ""} · {pkg.description?.substring(0, 40)}{pkg.description?.length > 40 ? "..." : ""}</div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div style={{ fontWeight: 700, color: G, fontSize: 15 }}>{fmtPrice(pkg.price)}</div>
                        <div style={{ display: "flex", gap: 5, marginTop: 5, justifyContent: "flex-end" }}>
                          <button onClick={() => setEditingPkg({ ...pkg, images: [...(pkg.images || [])] })} style={{ background: GL, color: GD, border: `1px solid ${G}44`, borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontSize: 11, fontWeight: 700 }}>Edit</button>
                          <button onClick={() => deletePkg(pkg.id)} style={{ background: "#fee2e2", color: "#c0392b", border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontSize: 11, fontWeight: 700 }}>Del</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {!sec && !showAddSec && (
              <div style={{ textAlign: "center", color: "#ccc", marginTop: "3rem", fontSize: 14 }}>Select a section from the left</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main App ─────────────────────────────────────── */
export default function App() {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdmin, setShowAdmin] = useState(false);
  const [pwModal, setPwModal] = useState(false);
  const [pw, setPw] = useState("");
  const [pwWrong, setPwWrong] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState(null);
  const [seeded, setSeeded] = useState(false);

  /* Seed default data if Firestore is empty */
  const seedDefaultData = async () => {
    const batch = writeBatch(db);
    DEFAULT_SECTIONS.forEach(sec => {
      batch.set(doc(db, "sections", sec.id), sec);
    });
    await batch.commit();
  };

  /* Listen to Firestore in real-time */
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "sections"), async (snap) => {
      if (snap.empty && !seeded) {
        setSeeded(true);
        await seedDefaultData();
        return;
      }
      const data = snap.docs.map(d => d.data()).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setSections(data);
      if (loading) {
        setLoading(false);
        setActiveTab(data[0]?.id);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const tryAdmin = () => {
    if (pw === "991727") { setShowAdmin(true); setPwModal(false); setPw(""); setPwWrong(false); }
    else setPwWrong(true);
  };

  const scrollTo = (id) => {
    setActiveTab(id);
    const el = document.getElementById(`sec-${id}`);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 118, behavior: "smooth" });
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#F9FBF9", flexDirection: "column", gap: 14 }}>
      <div style={{ width: 44, height: 44, borderRadius: "50%", background: GL, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>✨</div>
      <div style={{ color: G, fontWeight: 700, fontSize: 15 }}>Loading DecorDream...</div>
    </div>
  );

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", background: "#F9FBF9", minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,700;1,700&family=Lato:wght@300;400;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { background: #F9FBF9; -webkit-tap-highlight-color: transparent; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{box-shadow:0 0 0 0 rgba(37,211,102,0.4)} 60%{box-shadow:0 0 0 10px rgba(37,211,102,0)} }
        button, input, textarea { font-family: 'Lato', 'Segoe UI', sans-serif; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-thumb { background: #c8e6c9; border-radius: 3px; }
      `}</style>

      {/* Password modal */}
      {pwModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <div style={{ background: "#fff", borderRadius: 18, padding: "1.8rem", width: "100%", maxWidth: 320, boxShadow: "0 24px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ textAlign: "center", marginBottom: "1.4rem" }}>
              <div style={{ width: 52, height: 52, borderRadius: "50%", background: GL, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", fontSize: 22 }}>⚙️</div>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 700, color: "#1a1a1a" }}>Admin Access</div>
              <div style={{ color: "#aaa", fontSize: 13, marginTop: 4 }}>Enter your password</div>
            </div>
            <input type="password" placeholder="Password" value={pw}
              onChange={e => { setPw(e.target.value); setPwWrong(false); }}
              onKeyDown={e => e.key === "Enter" && tryAdmin()}
              style={{ width: "100%", padding: "11px 14px", border: `2px solid ${pwWrong ? "#e74c3c" : "#e0e0e0"}`, borderRadius: 10, fontSize: 15, outline: "none", marginBottom: 8 }} />
            
            <button onClick={tryAdmin} style={{ width: "100%", background: G, color: "#fff", border: "none", borderRadius: 10, padding: "12px", fontSize: 15, fontWeight: 700, cursor: "pointer", marginBottom: 8 }}>Login</button>
            <button onClick={() => { setPwModal(false); setPw(""); setPwWrong(false); }} style={{ width: "100%", background: "#f5f5f5", color: "#888", border: "none", borderRadius: 10, padding: "11px", fontSize: 14, cursor: "pointer" }}>Cancel</button>
          </div>
        </div>
      )}

      {showAdmin && <AdminPanel sections={sections} onClose={() => setShowAdmin(false)} />}

      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 200, background: scrolled ? "rgba(255,255,255,0.97)" : "transparent", backdropFilter: scrolled ? "blur(16px)" : "none", borderBottom: scrolled ? "1px solid #e8f5e9" : "none", transition: "all 0.3s" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.2rem", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: GL, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, border: `1.5px solid ${G}33` }}>✨</div>
            <div>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: 18, color: scrolled ? "#1a1a1a" : "#1a1a1a", lineHeight: 1.1 }}>DecorDream</div>
              <div style={{ fontSize: 8, color: G, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>Event Decorators</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={() => openWA()} style={{ background: "#fff", color: "#25D366", border: "2px solid #25D366", borderRadius: 20, padding: "7px 14px", cursor: "pointer", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", gap: 5 }}>
              <WAIcon size={12} /> Chat
            </button>
            <button onClick={() => setPwModal(true)} style={{ background: GL, color: GD, border: `1px solid ${G}44`, borderRadius: 20, padding: "7px 14px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Admin</button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "7rem 1.4rem 2.5rem", textAlign: "center", animation: "fadeUp 0.7s ease both" }}>
        <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 700, fontSize: "clamp(2rem, 7vw, 3.2rem)", color: "#1a1a1a", lineHeight: 1.2, marginBottom: "0.8rem" }}>
          Dream Decor<br />for Every <span style={{ color: G, fontStyle: "italic" }}>Event</span>
        </h1>
        <div style={{ width: 40, height: 3, background: `linear-gradient(to right, ${G}, #A5D6A7)`, borderRadius: 2, margin: "0 auto 1.5rem" }} />
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={() => openWA("Hello! I'd like to book a decoration consultation.")}
            style={{ background: "#fff", color: "#25D366", border: "2px solid #25D366", borderRadius: 25, padding: "11px 22px", fontSize: 14, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 7, animation: "pulse 2.5s infinite" }}>
            <WAIcon size={15} /> Book on WhatsApp
          </button>
          <button onClick={() => sections[0] && scrollTo(sections[0].id)} style={{ background: "transparent", color: "#555", border: "1.5px solid #ddd", borderRadius: 25, padding: "11px 22px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
            See Packages ↓
          </button>
        </div>
        <div style={{ display: "flex", marginTop: "2rem", border: "1px solid #e8f5e9", borderRadius: 14, overflow: "hidden", background: "#fff", boxShadow: "0 2px 12px rgba(67,160,71,0.07)" }}>
          {[["500+", "Events"], ["10+", "Years"], ["100%", "Clients"]].map(([n, l], i) => (
            <div key={l} style={{ flex: 1, padding: "14px 8px", textAlign: "center", borderRight: i < 2 ? "1px solid #e8f5e9" : "none" }}>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 700, color: G }}>{n}</div>
              <div style={{ fontSize: 10, color: "#aaa", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginTop: 2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky Tabs */}
      <div style={{ position: "sticky", top: 60, zIndex: 150, background: "rgba(255,255,255,0.97)", backdropFilter: "blur(16px)", borderBottom: "1px solid #e8f5e9", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1rem", display: "flex", overflowX: "auto", WebkitOverflowScrolling: "touch", scrollbarWidth: "none" }}>
          {sections.map(s => (
            <button key={s.id} onClick={() => scrollTo(s.id)}
              style={{ padding: "12px 14px", border: "none", borderBottom: activeTab === s.id ? `2.5px solid ${G}` : "2.5px solid transparent", background: "transparent", cursor: "pointer", fontWeight: activeTab === s.id ? 700 : 400, fontSize: 13, color: activeTab === s.id ? G : "#888", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", flexShrink: 0, transition: "all 0.2s" }}>
              <span style={{ fontSize: 15 }}>{s.emoji}</span> {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Packages */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "2rem 1.2rem 4rem" }}>
        {sections.map(section => (
          <div key={section.id} id={`sec-${section.id}`} style={{ marginBottom: "3rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "1.4rem", paddingBottom: "0.9rem", borderBottom: "1px solid #e8f5e9" }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: GL, border: "1px solid #c8e6c9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{section.emoji}</div>
              <div>
                <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: "clamp(1.4rem, 4vw, 1.9rem)", color: "#1a1a1a", lineHeight: 1.1 }}>{section.name}</h2>
                <div style={{ fontSize: 10, color: G, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", marginTop: 3 }}>Decoration Packages</div>
              </div>
            </div>
            {section.packages?.length === 0 ? (
              <div style={{ textAlign: "center", padding: "2.5rem", color: "#bbb", background: GL, borderRadius: 14, border: "2px dashed #c8e6c9", fontSize: 14 }}>No packages yet</div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 288px), 1fr))", gap: "1rem" }}>
                {section.packages?.map(pkg => <PackageCard key={pkg.id} pkg={pkg} sectionName={section.name} />)}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* CTA */}
      <div style={{ background: GL, borderTop: "1px solid #c8e6c9", padding: "3rem 1.5rem", textAlign: "center" }}>
        <div style={{ maxWidth: 480, margin: "0 auto" }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>💬</div>
          <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(1.4rem, 4vw, 2rem)", fontWeight: 700, color: "#1a1a1a", marginBottom: 8 }}>Get a Free Quote</h3>
          <p style={{ color: "#777", fontSize: 14, lineHeight: 1.75, marginBottom: "1.5rem" }}>Chat with us on WhatsApp for a custom quote. We reply within minutes.</p>
          <button onClick={() => openWA()} style={{ background: "#fff", color: "#25D366", border: "2px solid #25D366", borderRadius: 25, padding: "13px 32px", fontSize: 15, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, animation: "pulse 2.5s infinite" }}>
            <WAIcon size={16} /> WhatsApp Us
          </button>
          <div style={{ color: "#aaa", fontSize: 12, marginTop: 10 }}>+91 63951 43047 · 9 AM – 9 PM</div>
        </div>
      </div>

      {/* Footer */}
      <footer style={{ background: "#1a1a1a", padding: "1.2rem", textAlign: "center" }}>
        <div style={{ color: G, fontFamily: "'Cormorant Garamond', serif", fontSize: 15, marginBottom: 3 }}>DecorDream</div>
        <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 11 }}>© 2025 DecorDream Event Decorators</div>
      </footer>

      {/* Floating WhatsApp */}
      <button onClick={() => openWA()} style={{ position: "fixed", bottom: 20, right: 18, width: 52, height: 52, borderRadius: "50%", background: "#fff", color: "#25D366", border: "2px solid #25D366", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 20px rgba(37,211,102,0.35)", zIndex: 300, animation: "pulse 2.5s infinite" }}>
        <WAIcon size={24} />
      </button>
    </div>
  );
}
