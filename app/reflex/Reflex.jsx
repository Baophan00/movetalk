import React, { useState, useEffect, useRef } from "react";
import {
  BookOpen,
  Layers,
  AudioLines,
  MessagesSquare,
  Sprout,
  Flame,
  Bookmark,
  RotateCcw,
  Check,
  Play,
  Mic,
  Square,
  Volume2,
  Shuffle,
  Clock3,
  Star,
  X,
  Lightbulb,
  Headphones,
  Moon,
  Sun,
  Trophy,
  Pause,
  PanelTop,
  Repeat2,
} from "lucide-react";
import { groups, cards } from "./lesson";
import "./reflex.css";
import { plan, target } from "./plan";
import clips from "./clips.json";
const names = [
  "Vocabulary & Phrases",
  "Sentence Reflex",
  "Expand Your English",
  "Quick Response",
  "Real Talk",
];
const tips = [
  "Nhớ từ và cụm từ",
  "Đặt câu hỏi Do / Are",
  "Mở rộng câu từng bước",
  "Nghe và phản hồi",
  "Trò chuyện 6 lượt",
];
const icons = [BookOpen, Layers, Sprout, AudioLines, MessagesSquare];
const colors = ["#18745b", "#416ab7", "#8657bb", "#bd5c20", "#bd5069"];
const lookup = (id) => cards.find((x) => x.id === id);
const mix = (g) => {
  let a = g.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
function Recorder({ stop, onRecorded }) {
  const ref = useRef({}),
    [mode, M] = useState(""),
    [src, S] = useState("");
  useEffect(() => {
    const r = ref.current;
    r.dead = false;
    return () => {
      r.dead = true;
      r.stream?.getTracks().forEach((t) => t.stop());
      if (r.url) URL.revokeObjectURL(r.url);
    };
  }, []);
  async function record() {
    const r = ref.current;
    if (mode === "on") {
      r.rec.stop();
      r.stream.getTracks().forEach((t) => t.stop());
      return;
    }
    stop();
    M("wait");
    try {
      r.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (r.dead) {
        r.stream.getTracks().forEach((t) => t.stop());
        return;
      }
      let parts = [];
      r.rec = new MediaRecorder(r.stream);
      r.rec.ondataavailable = (e) => parts.push(e.data);
      r.rec.onstop = () => {
        if (r.dead) return;
        if (r.url) URL.revokeObjectURL(r.url);
        r.url = URL.createObjectURL(new Blob(parts, { type: r.rec.mimeType }));
        S(r.url);
        onRecorded?.();
        M("");
      };
      r.rec.start();
      M("on");
    } catch {
      r.stream?.getTracks().forEach((t) => t.stop());
      M("error");
    }
  }
  return (
    <div className="rxrec" title="Bản ghi tự xóa khi chuyển thẻ">
      <button disabled={mode === "wait"} onClick={record}>
        {mode === "on" ? <Square /> : <Mic />}
        {mode === "on"
          ? "Dừng ghi"
          : mode === "wait"
            ? "Đang mở mic…"
            : src
              ? "Ghi lại"
              : "Ghi âm"}
      </button>
      {src && <audio controls src={src} />}
      {mode === "error" && (
        <small>Kiểm tra quyền ghi âm trong trình duyệt.</small>
      )}
    </div>
  );
}
export default function Reflex({
  userId,
  Legacy,
  onBack,
  reviewMode,
  clipFor,
  voice,
}) {
  const key = "move.foundation.l01.v1." + userId;
  const [s, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  });
  const [view, go] = useState(reviewMode ? "old" : "home"),
    [flip, F] = useState(false),
    [hint, H] = useState(false),
    [step, P] = useState(0),
    [timer, T] = useState(null),
    [warn, W] = useState(""),
    [playing, A] = useState(false),
    [summary, B] = useState(null);
  const player = useRef(),
    touch = useRef(),
    active = useRef(0),
    score = s.score || {},
    days = s.days || {},
    saved = s.saved || [],
    q = s.queue || [],
    c = lookup(q[0]),
    d = new Date(),
    today = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  const patch = (o) => set((old) => ({ ...old, ...o }));
  const known = (g) => g.filter((x) => score[x.id]?.level > 0).length;
  const due = cards
    .filter((x) => score[x.id]?.due <= today)
    .sort((a, b) => score[a.id].due - score[b.id].due);
  let streak = 0;
  for (let n = days[today] ? today : today - 1; days[n]; n--) streak++;
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(s));
    } catch {
      W("Không thể lưu tiến độ trên thiết bị.");
    }
  }, [s]);
  const modal = useRef(null);
  const [recorded, setRecorded] = useState([false, false]);
  const [checked, check] = useState([]);
  const [browse, setBrowse] = useState(() => !!s.browse);
  function switchTab(b) {
    setBrowse(b);
    patch({ browse: b });
  }
  const [selected, select] = useState(() => s.selected ?? 0);
  const dayPlan = plan[selected],
    completed = s.completed || {},
    stage = s.stage;
  const task =
    stage != null ? plan[Math.floor(stage / 4)].steps[stage % 4] : null;
  const echo = task?.[3] === "echo";
  const reverse = s.reverse && c?.m === 1 && !task;
  function changeDay(n) {
    select(n);
    patch({ selected: n });
  }
  const slot = stage == null ? "free" : String(stage);
  const parked = () => ({
    ...s.parked,
    [slot]: q.length
      ? Object.fromEntries(
          ["queue", "label", "total", "attempted", "good", "retry"].map((k) => [
            k,
            s[k],
          ]),
        )
      : null,
  });
  function openStage(n) {
    const [title, pool, , kind] = plan[Math.floor(n / 4)].steps[n % 4];
    changeDay(Math.floor(n / 4));
    if (kind === "challenge") {
      check([]);
      setRecorded([false, false]);
      page("challenge");
      return;
    }
    if (stage === n && q.length) {
      page("learn");
      return;
    }
    if (s.parked?.[n]?.queue?.length) {
      patch({ ...s.parked[n], stage: n, parked: parked() });
      page("learn");
      return;
    }
    let g = pool;
    if (kind === "weak")
      g = [
        ...new Set([
          ...cards.filter((x) => score[x.id]?.level === 0 && x.m < 2),
          ...pool,
        ]),
      ].slice(0, 5);
    start(g, title, n);
  }
  function resumeFree() {
    patch({ ...s.parked.free, parked: parked(), stage: null });
    page("learn");
  }
  const inProgress = dayPlan.steps.findIndex(
    (_, i) => pending(selected * 4 + i)?.length && !completed[selected * 4 + i],
  );
  const suggested =
    inProgress >= 0
      ? inProgress
      : dayPlan.steps.findIndex((_, i) => !completed[4 * selected + i]);
  const nextIndex = suggested < 0 ? 0 : suggested;
  function pending(n) {
    return n === stage ? q : s.parked?.[n]?.queue;
  }
  const dayDone = dayPlan.steps.reduce(
    (a, [, g], i) =>
      a +
      (completed[4 * selected + i]
        ? g.length || 1
        : pending(4 * selected + i)?.length
          ? g.length - pending(4 * selected + i).length
          : 0),
    0,
  );
  const [turn, setTurn] = useState(0);

  const [speaker, setSpeaker] = useState(s.speaker ?? null);
  const [motion, move] = useState(0);
  const gender = speaker || voice?.() || "female";
  React.useLayoutEffect(() => {
    if (view !== "learn") return;
    const dialog = modal.current;
    dialog.showModal();
    const before = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.documentElement.style.overflow = before;
    };
  }, [view]);
  function stop(keepClock = false) {
    active.current++;
    player.current?.pause();
    window.speechSynthesis?.cancel();
    A(false);
    if (keepClock !== true) T(null);
  }
  function say(text, done, skip = false) {
    stop();
    let a = active.current;
    const src =
      !skip &&
      (clips[text]
        ? (s.natural ? "/audio/l01-natural/" : "/audio/l01/") +
          (gender === "male" ? "m" : "f") +
          clips[text] +
          ".mp3"
        : clipFor?.(text));
    if (src) {
      const audio = (player.current = new Audio(src));
      audio.playbackRate = s.slow ? 0.8 : 1;
      audio.onended = () => {
        if (active.current === a) {
          A(false);
          done?.();
        }
      };
      const fallback = () => {
        if (active.current === a) say(text, done, true);
      };
      audio.onerror = fallback;
      A(true);
      audio.play().catch(fallback);
      return;
    }
    if (!window.speechSynthesis) {
      W("Trình duyệt chưa hỗ trợ đọc tiếng Anh.");
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = s.slow ? 0.8 : 1;
    const voices = speechSynthesis
      .getVoices()
      .filter((v) => /^en[-_]US/i.test(v.lang));
    const male = gender === "male";
    u.voice =
      voices.find((v) =>
        (male ? /David|Guy|Alex|Daniel/i : /Samantha|Jenny|Aria|Zira/i).test(
          v.name,
        ),
      ) ||
      voices[0] ||
      null;
    u.onend = () => {
      if (active.current === a) {
        A(false);
        done?.();
      }
    };
    u.onerror = () => {
      if (active.current === a) {
        A(false);
        W(
          "Chưa phát được âm thanh. Kiểm tra giọng tiếng Anh Mỹ trên thiết bị.",
        );
      }
    };
    A(true);
    speechSynthesis.speak(u);
  }
  useEffect(
    () => () => {
      active.current++;
      player.current?.pause();
      window.speechSynthesis?.cancel();
    },
    [],
  );
  useEffect(() => {
    if (timer > 0) {
      let id = setTimeout(() => T(timer - 1), 1000);
      return () => clearTimeout(id);
    }
  }, [timer]);
  function clear() {
    stop();
    F(false);
    H(false);
    P(0);
  }
  function page(v) {
    clear();
    go(v);
    if (v !== "learn") window.scrollTo({ top: 0, behavior: "instant" });
  }
  function start(g, label, which = null) {
    let list = g.slice(0, 10).map((x) => x.id);
    if (!list.length) return;
    patch({
      stage: which,
      parked: parked(),
      queue: list,
      total: list.length,
      label,
      attempted: [],
      good: [],
      retry: [],
    });
    page("learn");
  }
  const order = (g) =>
    [...g].sort((a, b) => {
      let rank = (x) => (!score[x.id] ? 1 : score[x.id].due <= today ? 0 : 2);
      return (
        rank(a) - rank(b) || (score[a.id]?.due || 0) - (score[b.id]?.due || 0)
      );
    });
  function rate(r) {
    if (!flip || !c || (c.m === 4 && step < 2)) return;
    const id = c.id,
      level = r === 2 ? Math.min(4, (score[id]?.level || 0) + 1) : 0;
    const next = q.slice(1),
      retry = s.retry.filter((x) => x !== id),
      good = s.good.filter((x) => x !== id);
    if (!r && !s.attempted.includes(id)) next.splice(3, 0, id);
    if (r === 2) good.push(id);
    else retry.push(id);
    const done = [...new Set([...s.attempted, id])];
    const todayList = [...new Set([...(days[today] || []), id])];
    patch({
      ...(stage != null && !next.length
        ? { completed: { ...completed, [stage]: true } }
        : {}),
      queue: next,
      good,
      retry,
      attempted: done,
      score: {
        ...score,
        [id]: {
          level,
          due: today + (r === 0 ? 0 : r === 1 ? 1 : [0, 3, 7, 14, 30][level]),
        },
      },
      days: { ...days, [today]: todayList },
    });
    clear();
    if (!next.length) {
      B({ good, retry, total: s.total });
      go("done");
    }
    move((n) => n + 1);
  }
  const scene = c?.m === 4,
    quick = c?.m === 3,
    listen = quick || scene || echo;
  const timed = c && c.m !== 2 && !echo;
  useEffect(() => {
    if (view !== "learn" || flip || !c) return;
    if (listen) return;
    if (!timed) return;
    const id = setTimeout(() => T(5), 350);
    return () => clearTimeout(id);
  }, [view, c?.id, flip, step, motion, turn, listen]);
  function retryClock() {
    stop();
    H(false);
    setTurn((x) => x + 1);
  }

  function reveal() {
    stop();
    F(!flip);
  }
  useEffect(() => {
    if (view !== "learn") return;
    function keydown(e) {
      if (e.target.closest("button, audio, input")) return;
      if (e.key === "Escape") page("home");
      if (e.code === "Space") {
        e.preventDefault();
        reveal();
      }
      if (e.key === "ArrowRight") rate(2);
      if (e.key === "ArrowLeft") rate(0);
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  });
  if (view === "old")
    return (
      <>
        <div className="rx">
          <button className="rxold" onClick={() => page("home")}>
            <Layers />
            Foundation 1 · L01
          </button>
        </div>
        <Legacy reviewMode={reviewMode} onBack={() => page("home")} />
      </>
    );
  const mini = (label, Icon, action, value) => (
    <button
      onClick={action}
      title={label}
      aria-label={label}
      className={"rxmini " + (value ? "on" : "")}
    >
      <Icon />
    </button>
  );
  const meter = (n, total) => (
    <div className="rxmeter">
      <i style={{ width: (100 * Math.min(n, total)) / total + "%" }} />
    </div>
  );
  const line = (t, l, vi) => (
    <div className="rxline" key={t}>
      <div>
        {l && <small>{l}</small>}
        {t}
        {vi && <small>{vi}</small>}
      </div>
      {mini("Nghe " + t, Volume2, () => say(t))}
    </div>
  );
  const daily = days[today]?.length || 0;
  const launch = () =>
    browse
      ? q.length && stage == null
        ? page("learn")
        : s.parked?.free?.queue?.length && stage != null
          ? resumeFree()
          : start(order(cards), "Luyện hôm nay")
      : openStage(selected * 4 + nextIndex);
  const playList = (arr, i = 0) => {
    if (i < arr.length) say(arr[i], () => playList(arr, i + 1));
  };
  const home = (
    <>
      <div className="rxtop">
        <span className="rxeyebrow">FOUNDATION 1</span>
        <div className="rxstats">
          <Flame color="#eb7a33" />
          {streak} ngày <Star color="#dda127" />
          {Object.values(days).reduce((a, d) => a + d.length, 0) * 10} XP{" "}
          {mini("Đổi giao diện", s.dark ? Sun : Moon, () =>
            patch({ dark: !s.dark }),
          )}
        </div>
      </div>
      <section className="rxhero">
        <div>
          <span className="rxeyebrow">LESSON 01 · A1</span>
          <h1>
            Làm quen ở<br />
            quán cà phê
          </h1>
          <p>
            Hỏi với <b>Do you</b> và <b>Are you</b>, trả lời và hỏi tiếp.
          </p>
          <button className="rxprimary" onClick={launch}>
            <Play fill="currentColor" />
            {browse
              ? (stage == null ? q.length : s.parked?.free?.queue?.length)
                ? "Học tiếp"
                : "Bắt đầu học"
              : suggested < 0
                ? "Luyện lại"
                : (pending(selected * 4 + nextIndex)?.length
                    ? "Học tiếp"
                    : "Bắt đầu") +
                  " ngày " +
                  (selected + 1)}
          </button>
        </div>
      </section>
      <div className="rxtabs">
        <button aria-pressed={!browse} onClick={() => switchTab(false)}>
          Lộ trình 3 ngày
        </button>
        <button aria-pressed={browse} onClick={() => switchTab(true)}>
          Tự luyện
        </button>
      </div>
      {!browse ? (
        <div className="rxplan">
          <div className="rxdays">
            {plan.map((d, i) => (
              <button
                key={i}
                aria-pressed={selected === i}
                onClick={() => changeDay(i)}
              >
                Ngày {i + 1}{" "}
                {d.steps.every((_, j) => completed[i * 4 + j]) && <Check />}
              </button>
            ))}
          </div>
          <div className="rxtop">
            <h2>{dayPlan.name}</h2>
            <small>
              {dayDone}/{target(dayPlan)} lượt
            </small>
          </div>
          {meter(dayDone, target(dayPlan))}
          <p className="rxguide">
            Bắt đầu nói trong 5 giây. Hết giờ, bạn vẫn có thể nói tiếp rồi tự
            lật thẻ.
          </p>
          {dayPlan.steps.map(([name, g, help], i) => {
            const n = selected * 4 + i,
              current = n === stage ? q : s.parked?.[n]?.queue;
            return (
              <button
                className={"rxpart " + (i === suggested ? "recommended" : "")}
                key={n}
                onClick={() => openStage(n)}
              >
                <i>{completed[n] ? <Check /> : i + 1}</i>
                <div>
                  <b>{name}</b>
                  <small>{help}</small>
                </div>
                <span>
                  {current?.length
                    ? "Học tiếp"
                    : completed[n]
                      ? "Ôn lại"
                      : g.length
                        ? g.length + (g[0]?.m === 4 ? " cảnh" : " thẻ")
                        : "Nói"}
                </span>
              </button>
            );
          })}
          <small>
            Hoàn thành từng phần để lưu mốc. Bạn có thể chọn bất kỳ ngày nào.
          </small>
        </div>
      ) : (
        <>
          <div className="rxbar">
            <div>
              <b>
                Hôm nay · {daily >= 10 ? daily + " thẻ ✓" : daily + "/10 thẻ"}
              </b>
              {meter(daily, 10)}
            </div>
            <button
              disabled={!due.length}
              onClick={() => start(due, "Đến hạn ôn")}
            >
              <RotateCcw />
              Ôn lại · {due.length}
            </button>
            <button
              disabled={!saved.length}
              onClick={() => start(saved.map(lookup), "Đã lưu")}
            >
              <Bookmark />
              Đã lưu · {saved.length}
            </button>
          </div>
          <div className="rxtop">
            <h2>Chọn cách luyện</h2>
            <span>{known(cards)}/100 nói tốt</span>
          </div>
          <div className="rxgrid">
            {groups.map((g, m) => {
              let Icon = icons[m];
              return (
                <button
                  className="rxmode"
                  style={{ "--accent": colors[m] }}
                  key={m}
                  onClick={() => start(order(g), names[m])}
                >
                  <i>
                    <Icon />
                  </i>
                  <div>
                    <b>{names[m]}</b>
                    <small>{tips[m]}</small>
                    {meter(known(g), g.length)}
                  </div>
                  <small>
                    {known(g)}/{g.length}
                  </small>
                </button>
              );
            })}
            <button
              className="rxmode rxmix"
              onClick={() =>
                start(
                  mix(groups.flatMap((g) => mix(g).slice(0, 2))),
                  "Luyện ngẫu nhiên",
                )
              }
            >
              <i>
                <Shuffle />
              </i>
              <div>
                <b>Trộn 10 thẻ</b>
                <small>Thử sức cả 5 phần</small>
              </div>
            </button>
          </div>
          <button
            className="rxold"
            onClick={() => patch({ reverse: !s.reverse })}
          >
            <Repeat2 />
            Sentence Reflex · {s.reverse ? "Anh → Việt" : "Việt → Anh"}
          </button>
        </>
      )}
      <button className="rxold" onClick={() => page("old")}>
        <PanelTop />
        Bộ thẻ cũ · 10 chủ đề
      </button>
      <small>
        Tiến độ lưu theo tài khoản trên trình duyệt này. Mỗi lượt tối đa 10 thẻ.
        Tiến độ lộ trình và tự luyện được lưu riêng.
      </small>
    </>
  );

  let learning = null;
  if (c) {
    const prompt = scene ? c.lines[step * 3] : echo ? c.en : c.q,
      answer = scene ? c.lines[step * 3 + 2] : c.en;
    const bookmark = saved.includes(c.id);
    const show = () =>
      say(prompt, () => {
        if (!flip) {
          if (!echo) T(5);
        }
      });
    const audio = [
      ...(prompt && !echo ? [prompt] : []),
      ...(c.chain || [answer]),
      ...(c.chunk ? [c.chunk[0]] : []),
      ...(c.more || []),
    ];
    learning = (
      <dialog
        ref={modal}
        className="rxmodal"
        aria-label="Luyện phản xạ"
        onCancel={(e) => {
          e.preventDefault();
          page("home");
        }}
      >
        <div className="rxstudy" style={{ "--accent": colors[c.m] }}>
          <div className="rxtop">
            {mini("Về bài học", X, () => page("home"))}
            <b>{echo ? "Nghe và nhắc lại" : names[c.m]}</b>
            {mini(
              bookmark ? "Bỏ lưu" : "Lưu thẻ",
              Bookmark,
              () =>
                patch({
                  saved: bookmark
                    ? saved.filter((id) => id !== c.id)
                    : [...saved, c.id],
                }),
              bookmark,
            )}
          </div>
          <div className="rxtop">
            <small>
              {stage != null
                ? "Ngày " + (1 + Math.floor(stage / 4)) + " · "
                : ""}
              {s.label}
            </small>
            <small>
              {s.total - q.length} / {s.total} xong
            </small>
          </div>
          {meter(s.total - q.length, s.total)}
          <div className="rxstage" key={c.id + ":" + step + ":" + motion}>
            <article
              className={"rxcard" + (flip ? " flipped" : "")}
              onClick={(e) => {
                if (!e.target.closest("button,audio")) reveal();
              }}
              onTouchStart={(e) => (touch.current = e.touches[0])}
              onTouchEnd={(e) => {
                let dx = e.changedTouches[0].clientX - touch.current.clientX;
                if (
                  Math.abs(dx) <
                  Math.abs(e.changedTouches[0].clientY - touch.current.clientY)
                )
                  return;
                if (Math.abs(dx) > 85) rate(dx > 0 ? 2 : 0);
              }}
            >
              <section
                className="rxface rxfront"
                inert={flip}
                aria-hidden={flip}
              >
                <div className="rxbody">
                  <span className="rxeyebrow">
                    {c.extra ? "MỞ RỘNG" : "TRỌNG TÂM"} · L01
                  </span>
                  {timed && (
                    <button
                      className={"rxclock " + (timer === 0 ? "over" : "")}
                      aria-label={listen ? "Nghe và đếm lại" : "Đếm lại 5 giây"}
                      onClick={listen ? show : retryClock}
                    >
                      <span style={{ "--time": (timer ?? 5) * 20 + "%" }}>
                        {timer ?? 5}s
                      </span>
                      {timer === 0
                        ? "Hết giờ · Thử lại"
                        : listen && timer === null
                          ? "Đếm sau khi nghe"
                          : "Bắt đầu nói"}
                      <RotateCcw />
                    </button>
                  )}
                  {listen && (
                    <>
                      <h3>
                        {scene
                          ? c.title + " · " + (step + 1) + "/3"
                          : echo
                            ? "Bắt chước nhịp câu"
                            : "Nghe và trả lời"}
                      </h3>
                      <button
                        className="rxlisten"
                        onClick={playing ? stop : show}
                      >
                        {playing ? <Pause /> : <Headphones />}
                        {playing
                          ? "Dừng nghe"
                          : scene
                            ? "Nghe bạn nói"
                            : echo
                              ? "Nghe câu mẫu"
                              : "Nghe câu hỏi"}
                      </button>
                    </>
                  )}
                  <h2>
                    {scene
                      ? c.lines[step * 3 + 1]
                      : echo
                        ? "Nghe rồi nhắc lại cả câu."
                        : reverse
                          ? c.en
                          : c.vi}
                  </h2>
                  {c.steps && (
                    <p>
                      1. Thêm ý “{c.steps[0]}”<br />
                      2. Nói lại với ý “{c.steps[1]}”
                    </p>
                  )}
                  {!listen && (
                    <small>
                      {c.m === 2
                        ? "Nói cả ba câu trước khi lật thẻ."
                        : "Thử nói trước khi lật thẻ."}
                    </small>
                  )}
                  {task?.[3] !== "test" &&
                    !reverse &&
                    (hint ? (
                      <p>{listen ? prompt : c.hint}</p>
                    ) : (
                      <button className="rxhint" onClick={() => H(true)}>
                        <Lightbulb />
                        {listen ? "Xem lời thoại" : "Gợi ý"}
                      </button>
                    ))}
                </div>
              </section>
              <section
                className="rxface rxback"
                inert={!flip}
                aria-hidden={!flip}
              >
                <div className="rxbody">
                  {listen && !echo && <p>{prompt}</p>}
                  {c.chain ? (
                    c.chain.map((x, i) =>
                      line(x, ["Câu gốc", "Thêm chi tiết", "Câu mở rộng"][i]),
                    )
                  ) : (
                    <>
                      <h2>
                        {answer} {mini("Nghe mẫu", Volume2, () => say(answer))}
                      </h2>
                      {c.ipa && <p>/{c.ipa}/</p>}
                      <small>{scene ? c.lines[step * 3 + 1] : c.vi}</small>
                      {c.chunk && line(c.chunk[0], "Cụm dùng ngay", c.chunk[1])}
                      {c.note && <p>{c.note}</p>}
                      {c.m === 1 && (
                        <small className="rxsound">
                          Nói liền{" "}
                          <b>
                            {c.en.startsWith("Do")
                              ? "Do you /də jə/"
                              : "Are you /ɚ jə/"}
                          </b>
                          , nhấn <b>{c.stress}</b>. Thử lên giọng nhẹ ở cuối
                          câu.
                        </small>
                      )}
                      {c.more?.map((x, i) =>
                        line(
                          x,
                          (quick
                            ? ["Cách trả lời khác", "Hỏi tiếp"]
                            : c.m === 0
                              ? ["Đời sống", "Công việc"]
                              : ["Trả lời có", "Trả lời không"])[i],
                          c.translations?.[i],
                        ),
                      )}
                      {c.contrast &&
                        line(c.contrast[0], "So sánh cách nói", c.contrast[1])}
                    </>
                  )}
                  <button
                    className="rxhint"
                    onClick={playing ? stop : () => playList(audio)}
                  >
                    <AudioLines />
                    {playing ? "Dừng nghe" : "Nghe cả thẻ"}
                  </button>
                </div>
              </section>
            </article>
          </div>
          <div className="rxtools">
            <button
              title="Đổi giọng đọc"
              onClick={() => {
                stop(true);
                setSpeaker(gender === "male" ? "female" : "male");
                patch({ speaker: gender === "male" ? "female" : "male" });
              }}
            >
              {gender === "male" ? "US Nam" : "US Nữ"}
            </button>
            <button
              title="Đổi giữa giọng rõ và hội thoại"
              onClick={() => {
                stop(true);
                patch({ natural: !s.natural });
              }}
            >
              {s.natural ? "Tự nhiên" : "Đọc rõ"}
            </button>
            <button onClick={() => patch({ slow: !s.slow })}>
              {s.slow ? "0.8×" : "1×"}
            </button>
            <Recorder
              stop={() => stop(true)}
              key={c.id + step + ":" + motion}
            />
          </div>
          <div className="rxactions">
            {!flip ? (
              <button className="rxprimary wide" onClick={reveal}>
                <Repeat2 />
                {listen ? "Xem câu mẫu" : "Lật thẻ"}
              </button>
            ) : (
              <>
                {scene && step < 2 ? (
                  <button
                    className="rxprimary wide"
                    onClick={() => {
                      stop();
                      F(false);
                      H(false);
                      P(step + 1);
                    }}
                  >
                    Lượt thoại tiếp theo
                  </button>
                ) : (
                  <div className="rxrate">
                    {["Chưa nói được", "Còn chậm", "Phản xạ tốt"].map(
                      (x, i) => {
                        let I = [RotateCcw, Clock3, Check][i];
                        return (
                          <button key={i} onClick={() => rate(i)}>
                            <I />
                            {x}
                            <small>
                              {
                                [
                                  "Ôn lại",
                                  "Ngày mai",
                                  [3, 7, 14, 30][
                                    Math.min(3, score[c.id]?.level || 0)
                                  ] + " ngày",
                                ][i]
                              }
                            </small>
                          </button>
                        );
                      },
                    )}
                  </div>
                )}
              </>
            )}
          </div>
          <button className="rxagain" onClick={reveal}>
            {flip ? "Lật lại" : "Chạm thẻ để lật"}
          </button>
          {warn && (
            <button className="rxnotice" onClick={() => W("")}>
              {warn}
              <X />
            </button>
          )}
        </div>
      </dialog>
    );
  }
  return (
    <div className={"rx " + (s.dark ? "rxdark" : "")}>
      <div className="rxinner">
        {warn && view !== "learn" && (
          <button className="rxnotice" onClick={() => W("")}>
            {warn}
            <X />
          </button>
        )}
        {view === "challenge" ? (
          <div className="rxchallenge">
            <button onClick={() => page("home")}>
              <X />
              Về bài học
            </button>
            <span className="rxeyebrow">NGÀY 3 · THỬ THÁCH NÓI</span>
            <h2>Làm quen tại quán cà phê</h2>
            <p>
              Đóng hai vai trong 6–8 lượt. Giới thiệu bản thân, tìm điểm chung
              rồi rủ bạn mới đi uống cà phê.
            </p>
            <b>Lần 1 · Nói tự nhiên</b>
            <Recorder
              stop={stop}
              onRecorded={() => setRecorded((a) => [true, a[1]])}
            />
            <p>
              Nghe lại và tự kiểm tra. Chọn một điểm để nói tốt hơn ở lần hai.
            </p>
            {[
              "Dùng Do you + động từ và Are you + từ mô tả",
              "Thêm một chi tiết thật khi trả lời",
              "Hỏi tiếp dựa vào điều vừa nghe",
            ].map((x, i) => (
              <label key={x}>
                <input
                  type="checkbox"
                  checked={checked.includes(i)}
                  onChange={() =>
                    check(
                      checked.includes(i)
                        ? checked.filter((v) => v !== i)
                        : [...checked, i],
                    )
                  }
                />
                {x}
              </label>
            ))}
            <b>Lần 2 · Sửa một điểm và nói lại</b>
            <Recorder
              stop={stop}
              onRecorded={() => setRecorded((a) => [a[0], true])}
            />
            <small>
              Bản ghi chỉ dùng để nghe lại và tự xóa khi rời màn hình. Nếu không
              dùng mic, hãy nói hai lần rồi tự đánh giá.
            </small>
            <button
              className="rxprimary wide"
              disabled={checked.length !== 3}
              onClick={() => {
                patch({ completed: { ...completed, 11: true } });
                page("home");
              }}
            >
              {recorded.every(Boolean)
                ? "Hoàn thành thử thách"
                : "Tôi đã luyện hai lần"}
            </button>
          </div>
        ) : view === "learn" ? (
          learning
        ) : view === "done" ? (
          <div className="rxdone">
            <Trophy size={56} />
            <h1>Hoàn thành {summary.total} thẻ!</h1>
            <p>
              {summary.good.length} phản xạ tốt · {summary.retry.length} cần
              luyện thêm
            </p>
            {stage != null && (
              <div className="rxnext">
                <b>
                  Ngày {Math.floor(stage / 4) + 1} · {task[0]}
                </b>
                <button
                  className="rxprimary"
                  onClick={() => openStage(stage + 1)}
                >
                  {stage % 4 === 3
                    ? "Sang ngày " + (Math.floor(stage / 4) + 2)
                    : "Tiếp tục · " +
                      plan[Math.floor(stage / 4)].steps[(stage % 4) + 1][0]}
                </button>
              </div>
            )}
            {!!summary.retry.length && (
              <button
                className="rxprimary"
                onClick={() => start(summary.retry.map(lookup), "Luyện lại")}
              >
                <RotateCcw />
                Luyện lại {summary.retry.length} thẻ
              </button>
            )}
            <button className="rxold" onClick={() => page("home")}>
              Về bài học
            </button>
          </div>
        ) : (
          home
        )}
      </div>
    </div>
  );
}
