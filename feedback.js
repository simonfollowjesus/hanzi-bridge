/* 汉字桥 Hanzi Bridge — 3-tier Growth Mindset feedback.
 *
 * Tier 1  every answer / flip: informational only (tick, red mismatch, replay). No praise, no voice-over.
 * Tier 2  four high-value moments only: retry_success, mastered_difficult, struggle, session_summary.
 * Tier 3  milestones: streaks, daily SRS queue cleared, level checkpoints.
 *
 * getFeedbackEvent(state) is pure: it reads a plain JSON state and returns a plain JSON event.
 * nextCounters(state, correct) is the matching pure helper that computes the counters to save.
 * Works in the browser (window.HBFeedback) and in Node (module.exports).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.HBFeedback = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // Modules whose answers can earn Tier 2 (answer-level) feedback. Everything else stays Tier 1.
  const T2_MODULES = ["dictation", "srs"];
  const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100, 200, 365];

  /**
   * @param {object} s
   *   s.event                  "answer" | "flip" | "session_end" | "milestone"
   *   s.module                 "flashcard" | "dictation" | "srs" | "reading" | "challenge" | "game"
   *   s.correct                bool (answer events)
   *   s.attempt                1-based attempt number on this item (answer events)
   *   s.hint_or_replay_used    bool: hint, pinyin, English meaning or audio replay used on this item since the last wrong attempt
   *   s.historical_error_count int: this user's past errors on this item, BEFORE this answer (from the Sheet error log)
   *   s.consecutive_errors     int: errors in a row, AFTER this answer (same item or back-to-back items; reset on correct)
   *   s.item_kind              "word" | "sentence" (used to pick a concrete next step)
   *   s.item_id                string
   *   s.last_feedback          {tier, triggerType, item_id, item_index} | null   (the previous event this session)
   *   s.item_index             int: position of this item in the session
   *   s.session                {items, first_try, retry_successes, mastered, passages, struggles} (session_end)
   *   s.milestone              {type: "streak"|"queue_cleared"|"checkpoint", value} (milestone)
   *   s.mode                   "kids" | "adult"
   *   s.ui_lang                "en" | "zh"
   * @returns {{tier:1|2|3, triggerType:string, data?:object}}
   */
  function getFeedbackEvent(s) {
    const ev = s.event || "answer";

    if (ev === "milestone") {
      const m = s.milestone || {};
      if (m.type === "streak" && !STREAK_MILESTONES.includes(m.value)) return { tier: 1, triggerType: "none" };
      return { tier: 3, triggerType: m.type || "milestone", data: { value: m.value } };
    }
    if (ev === "session_end") return { tier: 2, triggerType: "session_summary", data: summaryData(s.session || {}) };
    if (ev === "flip") return { tier: 1, triggerType: "flip" };

    const tier1 = { tier: 1, triggerType: s.correct ? "correct" : "incorrect" };
    if (!T2_MODULES.includes(s.module)) return tier1;

    if (s.correct) {
      // 1. Retry success: an earlier attempt on this item was wrong, the learner used a hint or replay, now correct.
      if ((s.attempt || 1) > 1 && s.hint_or_replay_used) return { tier: 2, triggerType: "retry_success" };
      // 2. Previously difficult word, recalled on the first try with no help.
      if ((s.attempt || 1) === 1 && !s.hint_or_replay_used && (s.historical_error_count || 0) >= 2) {
        const lf = s.last_feedback;
        // No back-to-back mastered pop-ups: the second one in a row stays Tier 1 (the progress report still counts it).
        if (lf && lf.tier === 2 && lf.triggerType === "mastered_difficult" && lf.item_index === (s.item_index || 0) - 1) return tier1;
        return { tier: 2, triggerType: "mastered_difficult", data: { previous_errors: s.historical_error_count } };
      }
      return tier1; // easy first-try wins are never praised
    }

    // 3. Struggle: fire once when the run of errors reaches 2, not again on every further miss.
    if ((s.consecutive_errors || 0) === 2) return { tier: 2, triggerType: "struggle", data: { next_step: s.item_kind === "sentence" ? "slow_and_chunk" : "ime_check" } };
    return tier1;
  }

  // Pure counter update, to be saved to the Sheet: returns new values, does not mutate.
  function nextCounters(s, correct) {
    return {
      historical_error_count: (s.historical_error_count || 0) + (correct ? 0 : 1),
      consecutive_errors: correct ? 0 : (s.consecutive_errors || 0) + 1,
      hint_or_replay_used: correct ? false : !!s.hint_or_replay_used,
      is_retry_success: !!(correct && (s.attempt || 1) > 1 && s.hint_or_replay_used)
    };
  }

  function summaryData(x) {
    return { items: x.items || 0, first_try: x.first_try || 0, retry_successes: x.retry_successes || 0,
      mastered: x.mastered || 0, passages: x.passages || 0, struggles: x.struggles || 0, accuracy: x.items ? Math.round((x.first_try || 0) / x.items * 100) : null };
  }

  // ---------------- copy: [trigger][mode][lang] -> variants (EN <= 18 words, ZH <= 25 characters)
  const COPY = {
    retry_success: {
      kids: { en: ["Re-listening paid off! You nailed it on your second try.", "You used the hint and fixed it. That's how learning works!"],
              zh: ["重听一遍真的有用，这次你找对了！", "你用了提示，自己改对了！"] },
      adult: { en: ["Good catch after reviewing the hint. That active recall builds retention.", "Corrected after a replay. Retrieval after an error strengthens memory."],
               zh: ["借助提示完成纠正，这种主动回忆最加深记忆。", "重听后改正，出错后的回忆记得更牢。"] } },
    mastered_difficult: {
      kids: { en: ["This word tricked you before, and today you typed it all by yourself!", "You missed this one before. Now you know it. Your practice worked!"],
              zh: ["这个词以前难倒过你，今天你自己写对了！", "以前错过的词，现在你会了，练习有用！"] },
      adult: { en: ["Previously missed {n} times, now recalled independently. Moved closer to mastery.", "A former error item, recalled without hints. Your review is paying off."],
               zh: ["曾错 {n} 次，现在独立回忆正确，离掌握更近了。", "以前的错题，这次无提示答对，复习见效了。"] } },
    struggle: {
      kids: { en: { slow_and_chunk: ["Tricky sentence! Tap 0.75x speed and listen to one word at a time."],
                    ime_check: ["Tricky word! Listen again, then pick the IME character that matches the meaning."] },
              zh: { slow_and_chunk: ["这句有点难！点 0.75 倍速，一个词一个词听。"],
                    ime_check: ["这个词有点难！再听一遍，选意思对的那个字。"] } },
      adult: { en: { slow_and_chunk: ["High-error item. Slow playback to 0.75x and type it word by word."],
                     ime_check: ["High-error item. Try 0.75x playback, then check the IME candidate against the English meaning."] },
               zh: { slow_and_chunk: ["易错题：试试 0.75 倍速，逐词输入。"],
                     ime_check: ["易错题：0.75 倍速重听，按英文意思选候选字。"] } } },
    session_summary: {
      // built from parts; only non-zero parts are shown
      en: { head: "Session complete:", retry_successes: n => `${n} tricky item${n > 1 ? "s" : ""} corrected`, mastered: n => `${n} previously missed word${n > 1 ? "s" : ""} mastered`,
            passages: n => `${n} passage${n > 1 ? "s" : ""} read`, first_try: (n, t) => `${n} of ${t} right first time`, empty: "Session complete. Every round adds up." },
      zh: { head: "本轮完成：", retry_successes: n => `改正 ${n} 道难题`, mastered: n => `掌握 ${n} 个以前错过的词`, passages: n => `读完 ${n} 篇短文`, first_try: (n, t) => `${t} 题中 ${n} 题一次答对`, empty: "本轮完成，每一轮都在积累。" } },
    milestone: {
      streak: { en: n => `${n}-day streak`, zh: n => `连续学习 ${n} 天` },
      queue_cleared: { en: () => "Today's review is done", zh: () => "今天的复习完成了" },
      checkpoint: { en: v => `Checkpoint: ${v}`, zh: v => `关卡：${v}` } }
  };

  let rot = 0;
  // Turn an event into display text (+ the key of its pre-recorded line, for kids-mode voice).
  function messageFor(evt, mode, lang) {
    mode = mode === "adult" ? "adult" : "kids"; lang = lang === "zh" ? "zh" : "en";
    if (evt.tier === 2 && evt.triggerType === "session_summary") {
      const C = COPY.session_summary[lang], d = evt.data, parts = [];
      if (d.retry_successes) parts.push(C.retry_successes(d.retry_successes));
      if (d.mastered) parts.push(C.mastered(d.mastered));
      if (d.passages) parts.push(C.passages(d.passages));
      if (d.items) parts.push(C.first_try(d.first_try, d.items));
      const text = !parts.length ? C.empty : lang === "zh" ? C.head + parts.join("，") + "。" : `${C.head} ${parts.join(", ")}.`;
      return { text, key: null };
    }
    if (evt.tier === 3) { const M = COPY.milestone[evt.triggerType]; return { text: M ? M[lang](evt.data && evt.data.value) : "", key: null }; }
    if (evt.tier !== 2) return { text: "", key: null };
    let list = COPY[evt.triggerType][mode][lang], sub = "";
    if (evt.triggerType === "struggle") { sub = evt.data.next_step; list = list[sub]; }
    const i = rot++ % list.length;
    const text = list[i].replace("{n}", evt.data && evt.data.previous_errors != null ? evt.data.previous_errors : "");
    return { text, key: `${evt.triggerType}${sub ? "_" + sub : ""}_${i}`, variant: i };
  }

  return { getFeedbackEvent, nextCounters, messageFor, COPY, T2_MODULES, STREAK_MILESTONES };
});
