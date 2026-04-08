"use client";
import { useState, useEffect, useRef, useCallback } from "react";

// ─── Constants ───────────────────────────────────────────────────────────────

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

const WEEKDAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

const HOLIDAYS = {
  "1-1": "New Year",      "2-14": "Valentine's", "3-17": "St. Patrick's",
  "4-1": "April Fools",   "5-12": "Mother's Day", "6-19": "Juneteenth",
  "7-4": "Independence",  "9-1":  "Labor Day",    "10-31": "Halloween",
  "11-11": "Veterans Day","11-27": "Thanksgiving","12-25": "Christmas",
};

const SEASONAL_PALETTES = [
  ["#1a3a4a","#2c6f8f","#7ec8b4","#b2dfdb"],
  ["#3d2b1f","#8b5e3c","#d4a76a","#f5e0c0"],
  ["#1a3d20","#2e7d32","#81c784","#c8e6c9"],
  ["#1a237e","#283593","#7986cb","#c5cae9"],
  ["#2c1654","#6a1b9a","#ce93d8","#f3e5f5"],
  ["#1b4f72","#2e86c1","#85c1e9","#d6eaf8"],
  ["#7d3c00","#d68910","#f9e79f","#fef9e7"],
  ["#1a2a1a","#2e5e2e","#7dba6a","#d4edda"],
  ["#4a1010","#c0392b","#f1948a","#fadbd8"],
  ["#1c2833","#2e4057","#85929e","#d5d8dc"],
  ["#212f3c","#566573","#aab7b8","#eaecee"],
  ["#0d1b2a","#1b4f72","#5dade2","#d6eaf8"],
];

const SEASON_ICONS = [
  ["❄","🌨","🌬"],["❄","💘","🌷"],["🌱","🌸","☘"],["🌷","🌧","🐣"],
  ["🌺","☀","🌿"],["☀","🌊","🌻"],["🎆","🌽","🌴"],["🌾","🌻","☀"],
  ["🍂","🍁","🌙"],["🎃","🍄","🍎"],["🌨","🦃","🍂"],["❄","🎄","⭐"],
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const dateKey = (d) =>
  d ? `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` : "";

const rangeKey = (start, end) =>
  end ? `${dateKey(start)}__${dateKey(end)}` : dateKey(start);

const monthKey = (d) => `${d.getFullYear()}-${d.getMonth()}`;

const fmtDate = (d) =>
  d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—";

const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
const firstDayOf  = (y, m) => new Date(y, m, 1).getDay();

// ─── HeroCanvas ──────────────────────────────────────────────────────────────

function HeroCanvas({ month }) {
  const ref = useRef(null);

  const draw = useCallback(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = (canvas.width  = canvas.offsetWidth  || 600);
    const h = (canvas.height = canvas.offsetHeight || 260);
    const p = SEASONAL_PALETTES[month];

    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, p[0]);
    grad.addColorStop(0.5, p[1]);
    grad.addColorStop(1, p[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.globalAlpha = 0.12;
    for (let i = 0; i < 8; i++) {
      const x = Math.sin(i * 2.5) * w * 0.4 + w / 2;
      const y = Math.cos(i * 1.8) * h * 0.3 + h / 2;
      const r = 30 + i * 15;
      const cg = ctx.createRadialGradient(x, y, 0, x, y, r);
      cg.addColorStop(0, p[3]);
      cg.addColorStop(1, "transparent");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 0.07;
    ctx.strokeStyle = p[3];
    ctx.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath(); ctx.moveTo(i * (w / 11), 0); ctx.lineTo(i * (w / 11), h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * (h / 11)); ctx.lineTo(w, i * (h / 11)); ctx.stroke();
    }

    ctx.globalAlpha = 0.18;
    ctx.font = `${h * 0.38}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = p[3];
    ctx.fillText(SEASON_ICONS[month][0], w * 0.5, h * 0.5);
    ctx.globalAlpha = 1;
  }, [month]);

  useEffect(() => {
    draw();
    const ro = new ResizeObserver(draw);
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, [draw]);

  return (
    <canvas
      ref={ref}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
}

// ─── DayCell ─────────────────────────────────────────────────────────────────

function DayCell({ day, month, year, isToday, isStart, isEnd, inRange, hasNote, holiday, onClick, onHover }) {
  const classes = [
    "day-cell",
    isToday  ? "today"       : "",
    isStart  ? "range-start" : "",
    isEnd    ? "range-end"   : "",
    inRange  ? "in-range"    : "",
    hasNote  ? "has-note"    : "",
  ].filter(Boolean).join(" ");

  return (
    <div
      className={classes}
      onClick={() => onClick(day)}
      onMouseEnter={() => onHover(day)}
    >
      {day}
      {holiday && <span className="holiday-badge">{holiday.split("'")[0]}</span>}
    </div>
  );
}

// ─── NoteItem ─────────────────────────────────────────────────────────────────

function NoteItem({ label, text, onDelete }) {
  return (
    <div className="note-item">
      <div className="note-date">{label}</div>
      <div className="note-text">{text}</div>
      <button className="note-del" onClick={onDelete} aria-label="Delete note">×</button>
    </div>
  );
}

// ─── WallCalendar (main) ──────────────────────────────────────────────────────

export default function WallCalendar() {
  const [cur,        setCur]        = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [rangeStart, setRangeStart] = useState(null);
  const [rangeEnd,   setRangeEnd]   = useState(null);
  const [hovered,    setHovered]    = useState(null);
  const [activeTab,  setActiveTab]  = useState("range");
  const [noteInput,  setNoteInput]  = useState("");
  const [notes, setNotes] = useState([]);
  const [memos, setMemos] = useState([]);
  const [dark,       setDark]       = useState(false);

  const y = cur.getFullYear();
  const m = cur.getMonth();
  const today = new Date();

  // Persist
  useEffect(() => localStorage.setItem("wallcal_notes", JSON.stringify(notes)), [notes]);
  useEffect(() => localStorage.setItem("wallcal_memos", JSON.stringify(memos)), [memos]);

  // Switch tab → load memo
  useEffect(() => {
    if (activeTab === "month") setNoteInput(memos[monthKey(cur)] || "");
    else setNoteInput("");
  }, [activeTab, cur, memos]);

  // Navigation
  const prevMonth = () => { setCur(new Date(y, m - 1, 1)); setRangeStart(null); setRangeEnd(null); };
  const nextMonth = () => { setCur(new Date(y, m + 1, 1)); setRangeStart(null); setRangeEnd(null); };

  // Day picking
  const pickDay = (d) => {
    const clicked = new Date(y, m, d);
    if (!rangeStart || rangeEnd) {
      setRangeStart(clicked);
      setRangeEnd(null);
    } else if (clicked < rangeStart) {
      setRangeEnd(rangeStart);
      setRangeStart(clicked);
    } else {
      setRangeEnd(clicked);
    }
  };

  // Effective end for hover preview
  const effEnd = rangeEnd || (hovered && rangeStart && !rangeEnd ? new Date(y, m, hovered) : null);

  // Save note
  const saveNote = () => {
    const text = noteInput.trim();
    if (!text) return;
    if (activeTab === "month") {
      setMemos((prev) => ({ ...prev, [monthKey(cur)]: text }));
    } else {
      if (!rangeStart) { alert("Please select a date range first."); return; }
      const key = rangeKey(rangeStart, rangeEnd);
      setNotes((prev) => ({
        ...prev,
        [key]: [...(prev[key] || []), { text, saved: new Date().toLocaleString() }],
      }));
      setNoteInput("");
    }
  };

  const deleteNote = (key, idx) => {
    setNotes((prev) => {
      const arr = [...(prev[key] || [])];
      arr.splice(idx, 1);
      const next = { ...prev };
      if (arr.length) next[key] = arr; else delete next[key];
      return next;
    });
  };

  const deleteMemo = () => setMemos((prev) => { const n = { ...prev }; delete n[monthKey(cur)]; return n; });

  // Build days
  const blanks = firstDayOf(y, m);
  const total  = daysInMonth(y, m);
  const days   = Array.from({ length: total }, (_, i) => i + 1);

  // Range display
  const rangeText = () => {
    if (!rangeStart) return null;
    if (!rangeEnd) return <><strong>{fmtDate(rangeStart)}</strong> — select end date</>;
    const diff = Math.round((rangeEnd - rangeStart) / 86400000) + 1;
    return <><strong>{fmtDate(rangeStart)}</strong> → <strong>{fmtDate(rangeEnd)}</strong><br /><span style={{ fontSize: 11, color: "#9a8f80" }}>{diff} day{diff > 1 ? "s" : ""} selected</span></>;
  };

  // Notes for this month
  const monthNotes = Object.entries(notes).filter(([key]) => {
    const mk = `${y}-${m}`;
    return key.startsWith(mk) || key.includes(`__${mk}`);
  });

  return (
    <>
      <style>{css(dark)}</style>
      <div className="cal-shell">
        {/* Punch holes */}
        <div className="punch-holes">
          {Array.from({ length: 9 }).map((_, i) => <div key={i} className="hole" />)}
        </div>

        <div className="cal-body">
          {/* ── Left panel ── */}
          <div className="left-panel">
            <div className="hero-wrap">
              <HeroCanvas month={m} />
              <div className="month-overlay">
                <div>
                  <div className="month-title">{MONTHS[m]}</div>
                  <div className="year-label">{y}</div>
                </div>
                <div className="nav-row">
                  <button className="nav-btn" onClick={prevMonth}>←</button>
                  <button className="nav-btn" onClick={nextMonth}>→</button>
                </div>
              </div>
              <button className="theme-btn" onClick={() => setDark((d) => !d)}>
                {dark ? "☀" : "☾"} Theme
              </button>
            </div>

            {/* Weekday headers */}
            <div className="weekdays">
              {WEEKDAYS.map((w) => <div key={w} className="wd">{w}</div>)}
            </div>

            {/* Days grid */}
            <div className="days-grid" onMouseLeave={() => setHovered(null)}>
              {Array.from({ length: blanks }).map((_, i) => <div key={`b${i}`} />)}
              {days.map((d) => {
                const thisDate  = new Date(y, m, d);
                const isToday   = today.getFullYear() === y && today.getMonth() === m && today.getDate() === d;
                const isStart   = rangeStart && dateKey(rangeStart) === dateKey(thisDate);
                const isEnd     = rangeEnd   && dateKey(rangeEnd)   === dateKey(thisDate);
                const inRange   = rangeStart && effEnd && thisDate > rangeStart && thisDate < effEnd && !isStart;
                const noteKey   = Object.keys(notes).find((k) => k.startsWith(dateKey(thisDate)));
                const holiday   = HOLIDAYS[`${m + 1}-${d}`];
                return (
                  <DayCell
                    key={d}
                    day={d} month={m} year={y}
                    isToday={isToday}
                    isStart={!!isStart}
                    isEnd={!!isEnd}
                    inRange={!!inRange}
                    hasNote={!!noteKey}
                    holiday={holiday}
                    onClick={pickDay}
                    onHover={(dd) => { if (rangeStart && !rangeEnd) setHovered(dd); }}
                  />
                );
              })}
            </div>
          </div>

          {/* ── Right panel ── */}
          <div className="right-panel">
            <div className="panel-header">Notes &amp; Memos</div>
            <div className="panel-sub">Select a date range on the calendar</div>

            <div className="range-display">
              {rangeText() || "No date range selected."}
            </div>

            <div className="notes-area">
              {/* Tabs */}
              <div className="note-tabs">
                <div className={`note-tab${activeTab === "range" ? " active" : ""}`} onClick={() => setActiveTab("range")}>Range Note</div>
                <div className={`note-tab${activeTab === "month" ? " active" : ""}`} onClick={() => setActiveTab("month")}>Month Memo</div>
              </div>

              <textarea
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder={activeTab === "month" ? `Write a memo for ${MONTHS[m]}...` : "Write a note for the selected range..."}
              />
              <button className="save-btn" onClick={saveNote}>Save Note ✓</button>

              {/* Saved notes list */}
              <div className="notes-list">
                {activeTab === "month" ? (
                  memos[monthKey(cur)]
                    ? <NoteItem label="Month Memo" text={memos[monthKey(cur)]} onDelete={deleteMemo} />
                    : <EmptyHint text="No month memo yet." />
                ) : monthNotes.length ? (
                  monthNotes.map(([key, arr]) =>
                    arr.map((n, i) => {
                      const parts = key.split("__");
                      const sd = keyToDate(parts[0]);
                      const ed = parts[1] ? keyToDate(parts[1]) : null;
                      return (
                        <NoteItem
                          key={`${key}-${i}`}
                          label={ed ? `${fmtDate(sd)} → ${fmtDate(ed)}` : fmtDate(sd)}
                          text={n.text}
                          onDelete={() => deleteNote(key, i)}
                        />
                      );
                    })
                  )
                ) : (
                  <EmptyHint text="No notes for this month yet." />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Mini helpers ─────────────────────────────────────────────────────────────

function EmptyHint({ text }) {
  return <div style={{ fontSize: 12, color: "#b0a898", textAlign: "center", padding: "16px 0" }}>{text}</div>;
}

function keyToDate(key) {
  const [yr, mo, da] = key.split("-").map(Number);
  return new Date(yr, mo, da);
}

// ─── CSS-in-JS ────────────────────────────────────────────────────────────────

function css(dark) {
  return `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=DM+Sans:wght@300;400;500&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'DM Sans', sans-serif;
      background: ${dark ? "#1a1a1a" : "#f0ece4"};
      min-height: 100vh;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding: 20px;
      transition: background 0.3s;
    }

    .cal-shell {
      width: 100%; max-width: 900px;
      background: ${dark ? "#242220" : "#faf8f4"};
      border-radius: 2px;
      box-shadow: 0 8px 40px rgba(0,0,0,${dark ? ".5" : ".18"}), 0 2px 8px rgba(0,0,0,.1);
      overflow: hidden;
      transition: background 0.3s, box-shadow 0.3s;
    }

    .punch-holes {
      display: flex; justify-content: space-around;
      padding: 0 60px; background: ${dark ? "#2e2c28" : "#e8e3da"};
      height: 28px; align-items: center;
      border-bottom: 1px solid ${dark ? "#3a3830" : "#d4cfc5"};
    }
    .hole {
      width: 18px; height: 18px; border-radius: 50%;
      background: ${dark ? "#1a1916" : "#c4bfb5"};
      box-shadow: inset 0 2px 4px rgba(0,0,0,.25);
    }

    .cal-body { display: grid; grid-template-columns: 1fr 320px; min-height: 500px; }
    .left-panel { display: flex; flex-direction: column; border-right: 1px solid ${dark ? "#3a3830" : "#e0dbd0"}; }

    .hero-wrap { height: 260px; overflow: hidden; position: relative; }
    .month-overlay {
      position: absolute; bottom: 0; left: 0; right: 0;
      background: linear-gradient(transparent, rgba(0,0,0,.55));
      padding: 20px 24px 16px;
      display: flex; align-items: flex-end; justify-content: space-between;
    }
    .month-title { font-family: 'Playfair Display', serif; color: #fff; font-size: 36px; font-weight: 400; letter-spacing: -.5px; line-height: 1; }
    .year-label  { font-family: 'DM Sans', sans-serif; color: rgba(255,255,255,.75); font-size: 15px; font-weight: 300; letter-spacing: 2px; }
    .nav-row { display: flex; gap: 6px; }
    .nav-btn {
      width: 32px; height: 32px; border-radius: 50%;
      background: rgba(255,255,255,.2); border: 1px solid rgba(255,255,255,.35);
      color: #fff; font-size: 16px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: background .15s;
    }
    .nav-btn:hover { background: rgba(255,255,255,.35); }
    .theme-btn {
      position: absolute; top: 12px; right: 12px;
      padding: 5px 12px; font-size: 11px;
      background: rgba(255,255,255,.2); border: 1px solid rgba(255,255,255,.35);
      color: #fff; border-radius: 20px; cursor: pointer;
      font-family: 'DM Sans', sans-serif; letter-spacing: .5px;
      transition: background .15s;
    }
    .theme-btn:hover { background: rgba(255,255,255,.35); }

    .weekdays {
      display: grid; grid-template-columns: repeat(7,1fr);
      background: ${dark ? "#2a2825" : "#f5f1ea"};
      border-bottom: 1px solid ${dark ? "#3a3830" : "#e0dbd0"};
      padding: 0 12px;
    }
    .wd { text-align: center; padding: 10px 0 8px; font-size: 11px; font-weight: 500; letter-spacing: 1.5px; color: ${dark ? "#6a6560" : "#9a8f80"}; text-transform: uppercase; }

    .days-grid { display: grid; grid-template-columns: repeat(7,1fr); padding: 8px 12px 16px; gap: 2px; flex: 1; }

    .day-cell {
      aspect-ratio: 1; display: flex; align-items: center; justify-content: center;
      font-size: 14px; font-weight: 400; color: ${dark ? "#ccc8c0" : "#4a4540"};
      border-radius: 50%; cursor: pointer; position: relative;
      transition: all .12s; user-select: none; flex-direction: column;
    }
    .day-cell:hover:not(.in-range):not(.range-start):not(.range-end) { background: ${dark ? "#3a3830" : "#e8e3da"}; }
    .day-cell.today { font-weight: 500; color: #c0392b; }
    .day-cell.today::after {
      content: ''; position: absolute; bottom: 4px; left: 50%; transform: translateX(-50%);
      width: 4px; height: 4px; border-radius: 50%; background: #c0392b;
    }
    .day-cell.in-range    { background: #ddeaf7; border-radius: 0; color: #1a4a7a; }
    .day-cell.range-start { background: #2c6fad; color: #fff; border-radius: 50% 0 0 50%; z-index: 1; }
    .day-cell.range-end   { background: #2c6fad; color: #fff; border-radius: 0 50% 50% 0; z-index: 1; }
    .day-cell.range-start.range-end { border-radius: 50%; }
    .day-cell.has-note::before {
      content: ''; position: absolute; top: 4px; right: 4px;
      width: 5px; height: 5px; border-radius: 50%; background: #e67e22;
    }

    .holiday-badge {
      font-size: 9px; background: #fff5e6; color: #d68910;
      border: 1px solid #f0c070; border-radius: 3px;
      padding: 1px 4px; position: absolute; bottom: 1px;
      left: 50%; transform: translateX(-50%);
      white-space: nowrap; font-weight: 500; pointer-events: none;
    }

    .right-panel { display: flex; flex-direction: column; background: ${dark ? "#1e1c1a" : "#fff"}; padding: 20px; }
    .panel-header { font-family: 'Playfair Display', serif; font-size: 18px; color: ${dark ? "#e0dbd0" : "#3a3530"}; margin-bottom: 4px; }
    .panel-sub    { font-size: 12px; color: ${dark ? "#6a6560" : "#9a8f80"}; margin-bottom: 16px; letter-spacing: .3px; }
    .range-display {
      background: ${dark ? "#2a2825" : "#f5f1ea"}; border-radius: 6px;
      padding: 12px; margin-bottom: 16px;
      font-size: 13px; color: ${dark ? "#b0a898" : "#5a5248"}; line-height: 1.6;
    }
    .range-display strong { color: #2c6fad; font-weight: 500; }

    .notes-area { flex: 1; display: flex; flex-direction: column; }
    .note-tabs  { display: flex; gap: 2px; margin-bottom: 10px; border-bottom: 1px solid ${dark ? "#3a3830" : "#e0dbd0"}; padding-bottom: 0; }
    .note-tab   { padding: 6px 14px 8px; font-size: 12px; color: ${dark ? "#6a6560" : "#9a8f80"}; cursor: pointer; border-bottom: 2px solid transparent; transition: all .15s; margin-bottom: -1px; }
    .note-tab.active { color: #2c6fad; border-bottom-color: #2c6fad; font-weight: 500; }

    textarea {
      flex: 1; width: 100%; min-height: 120px;
      border: 1px solid ${dark ? "#3a3830" : "#e0dbd0"}; border-radius: 6px;
      padding: 12px; font-family: 'DM Sans', sans-serif; font-size: 13px;
      color: ${dark ? "#ccc8c0" : "#4a4540"}; resize: none;
      background: ${dark ? "#2a2825" : "#fdfcfa"}; line-height: 1.6;
      transition: border-color .15s; outline: none;
    }
    textarea:focus { border-color: #2c6fad; }
    textarea::placeholder { color: ${dark ? "#5a5248" : "#b0a898"}; }

    .save-btn {
      margin-top: 10px; padding: 9px 20px;
      background: #2c6fad; color: #fff; border: none; border-radius: 6px;
      font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500;
      cursor: pointer; transition: background .15s; align-self: flex-end;
    }
    .save-btn:hover { background: #1a4a7a; }

    .notes-list { margin-top: 14px; flex: 1; overflow-y: auto; max-height: 200px; }
    .note-item  {
      padding: 10px 12px; border: 1px solid ${dark ? "#3a3830" : "#e8e3da"};
      border-radius: 6px; margin-bottom: 8px;
      background: ${dark ? "#2a2825" : "#fdfcfa"}; position: relative;
    }
    .note-date { font-size: 11px; color: ${dark ? "#6a6560" : "#9a8f80"}; margin-bottom: 4px; letter-spacing: .3px; }
    .note-text { font-size: 13px; color: ${dark ? "#ccc8c0" : "#4a4540"}; line-height: 1.5; white-space: pre-wrap; padding-right: 24px; }
    .note-del  {
      position: absolute; top: 8px; right: 8px;
      width: 20px; height: 20px; background: none; border: none;
      color: ${dark ? "#5a5248" : "#c0b8a8"}; cursor: pointer; font-size: 16px;
      display: flex; align-items: center; justify-content: center; border-radius: 3px;
    }
    .note-del:hover { background: ${dark ? "#3a3830" : "#f5f1ea"}; color: #c0392b; }

    @media (max-width: 680px) {
      body { padding: 0; }
      .cal-body { grid-template-columns: 1fr; }
      .left-panel { border-right: none; border-bottom: 1px solid ${dark ? "#3a3830" : "#e0dbd0"}; }
      .hero-wrap { height: 180px; }
      .month-title { font-size: 26px; }
      .right-panel { padding: 16px; }
      .notes-list { max-height: 160px; }
    }
  `;
}
