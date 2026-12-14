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
function Recorder({ stop }) {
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
  const [speaker, setSpeaker] = useState(null);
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
  function stop() {
    active.current++;
    player.current?.pause();
    window.speechSynthesis?.cancel();
    A(false);
    T(null);
  }
  function say(text, done, skip = false) {
    stop();
    let a = active.current;
    const src =
      !skip &&
      (clips[text]
        ? "/audio/l01/" + (gender === "male" ? "m" : "f") + clips[text] + ".mp3"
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
  function start(g, label) {
    let list = g.slice(0, 10).map((x) => x.id);
    if (!list.length) return;
    patch({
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
    listen = quick || scene;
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
    q.length ? page("learn") : start(order(cards), "Luyện hôm nay");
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
            {q.length ? "Học tiếp" : "Bắt đầu học"}
          </button>
        </div>
      </section>
      <div className="rxbar">
        <div>
          <b>Hôm nay · {daily >= 10 ? daily + " thẻ ✓" : daily + "/10 thẻ"}</b>
          {meter(daily, 10)}
        </div>
        <button disabled={!due.length} onClick={() => start(due, "Đến hạn ôn")}>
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
      <button className="rxold" onClick={() => page("old")}>
        <PanelTop />
        Bộ thẻ cũ · 10 chủ đề
      </button>
      <small>
        Tiến độ lưu theo tài khoản trên trình duyệt này. Mỗi lượt tối đa 10 thẻ.
        Đổi bộ sẽ thay lượt đang học, vẫn giữ kết quả đã đánh giá.
      </small>
    </>
  );

  let learning = null;
  if (c) {
    const prompt = scene ? c.lines[step * 3] : c.q,
      answer = scene ? c.lines[step * 3 + 2] : c.en;
    const bookmark = saved.includes(c.id);
    const show = () =>
      say(prompt, () => {
        if (quick && !flip) T(5);
      });
    const audio = [
      ...(prompt ? [prompt] : []),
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
            <b>{names[c.m]}</b>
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
            <small>{s.label}</small>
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
                  {listen && (
                    <>
                      <h3>
                        {scene
                          ? c.title + " · " + (step + 1) + "/3"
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
                            : "Nghe câu hỏi"}
                      </button>
                      {timer !== null && (
                        <small>
                          {timer
                            ? timer + " giây"
                            : "Thử thêm một chi tiết nhé!"}
                        </small>
                      )}
                    </>
                  )}
                  <h2>{scene ? c.lines[step * 3 + 1] : c.vi}</h2>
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
                        : "Thử nói bằng tiếng Anh trước khi lật thẻ."}
                    </small>
                  )}
                  {hint ? (
                    <p>{listen ? prompt : c.hint}</p>
                  ) : (
                    <button className="rxhint" onClick={() => H(true)}>
                      <Lightbulb />
                      {listen ? "Xem lời thoại" : "Gợi ý"}
                    </button>
                  )}
                </div>
              </section>
              <section
                className="rxface rxback"
                inert={!flip}
                aria-hidden={!flip}
              >
                <div className="rxbody">
                  {listen && <p>{prompt}</p>}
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
                stop();
                setSpeaker(gender === "male" ? "female" : "male");
              }}
            >
              {gender === "male" ? "US Nam" : "US Nữ"}
            </button>
            <button onClick={() => patch({ slow: !s.slow })}>
              {s.slow ? "0.8×" : "1×"}
            </button>
            <Recorder stop={stop} key={c.id + step + ":" + motion} />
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
        {view === "learn" ? (
          learning
        ) : view === "done" ? (
          <div className="rxdone">
            <Trophy size={56} />
            <h1>Hoàn thành {summary.total} thẻ!</h1>
            <p>
              {summary.good.length} phản xạ tốt · {summary.retry.length} cần
              luyện thêm
            </p>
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
