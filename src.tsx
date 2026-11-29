import {
  Zap,
  Wallet,
  Leaf,
  Shuffle,
  WandSparkles,
  Ellipsis,
  BriefcaseBusiness,
  Gift,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  SlidersHorizontal,
  Sparkles,
  Plus,
  X as Close,
  Headphones,
  MessageCircle,
} from "lucide-react";
import React, { useState as S } from "react";
import { IPhone17Frame } from "./iPhone17Frame";
import { createRoot } from "react-dom/client";
import { meals, labels, fresh, habits, deliveredPrice } from "./data";
import "./style.css";
import { Checkout } from "./Checkout";
import { MeituanHome } from "./MeituanHome";
import {
  Diary,
  OrderDetail,
  weeks,
  completedOrders,
  latestMeal,
  lastMealLabel,
  selection,
  type LunchOrder,
} from "./diary";
const pages = ["今天午饭吃什么", "今日午餐提案", "午餐日记", "我的"],
  icons = [Zap, Wallet, Leaf, Shuffle, BriefcaseBusiness, Gift],
  week = weeks[0].orders.map((o) => o.meal.i),
  frequency = (id: number) => weeks.flatMap(w => w.orders).filter(o => o.meal.i === id).length,
  rank = meals.map(m => m.i).sort((a,b) => frequency(b) - frequency(a));
const img = (i: number) => (
  <img
    src={meals[i].image}
    alt={meals[i].name}
    onError={(e) => {
      e.currentTarget.onerror = null;
      e.currentTarget.src = "/bowl.svg";
    }}
  />
);
type Proposal = {
  id: number;
  request: string;
  reply: string;
  filters: typeof fresh;
  scene: number;
  noodle: boolean;
  ids: number[];
  skipped: number[];
  priority: "price" | "eta" | null;
};
const adjustments = ["再便宜一点", "送快一点", "换一批看看"];
const replies = [
  "好嘞！结合你的饮食习惯和午餐预算，我已经帮你挑好了几份不重样的午餐，看看有没有合你胃口的吧～",
  "收到！今天时间紧，我优先帮你挑了配送快的午餐。",
  "今天帮你省一点，优先挑20元以内、有主食的午餐。",
  "今天吃得清爽一点，我帮你优先挑少油、多蔬菜的午餐。",
  "今天换点新花样，我帮你挑了最近比较少吃的菜系和主菜。",
  "考虑到你在办公室吃饭，我优先挑方便食用的午餐。",
  "今天对自己好一点，帮你挑了几份口碑不错的午餐。",
  "先看看你常吃的午餐。",
  "优先帮你找鱼肉、少油的套餐，配送限定在30分钟内。",
  "预算控制在25元以内，30分钟内送达的套餐里，先看看鱼肉。",
  "帮你挑了30元以内的日料。",
  "下午要见客户，先看看口味清淡的搭配。",
  "主食换成面条，其他条件继续保留。",
  "预算调整到30元以内。",
  "沿用之前的条件，把含配送费更便宜的套餐排在前面。",
  "其他条件照旧，这次先看送得更快的午餐。",
  "这次换掉上次卡片里的套餐，看看其他合适的选择。",
];
function Ranking({ limit }: { limit: number }) {
  return (
    <>
      {rank.slice(0, limit).map((id, j) => (
        <div className="rank" key={id}>
          <em>{j + 1}</em>
          {img(id)}
          <div>
            <b>{meals[id].name}</b>
            <p>{meals[id].shop}</p>
          </div>
          <small>{frequency(id)}次</small>
        </div>
      ))}
    </>
  );
}
function AppShell() {
  const storeScroll = React.useRef(0);
  const enteredAssistant = React.useRef(false);
  const read = () => {
    const route = ["agent", "proposal", "diary", "me"].indexOf(location.hash.slice(1).split("/")[0]);
    return enteredAssistant.current && route >= 0 ? route : 4;
  };
  const readOrder = () =>
    weeks
      .flatMap((w) => w.orders)
      .find((o) => location.hash === "#diary/" + o.id) ?? null;
  const [page, P] = S(read),
    [modal, M] = S(""),
    [scene, U] = S(0),
    [noodle, N] = S(false),
    [turns, setTurns] = S<Proposal[]>([]),
    [activeId, setActiveId] = S<number | null>(null),
    [busy, B] = S(false),
    [f, F] = S(fresh),
    [d, D] = S(fresh),
    [ban, X] = S(["香菜", "洋葱"]),
    [habit, H] = S(habits.slice(0, 4)),
    [budget, V] = S(25),
    [ranking, setRanking] = S(() => location.hash === "#me/ranking"),
    [pick, K] = S(0),
    [sel, T] = S<string[]>([]),
    [custom, C] = S(""),
    [votes, Q] = S<Record<string, number>>({}),
    [weekIndex, setWeek] = S(() =>
      Math.max(
        0,
        weeks.findIndex((w) => w.orders.includes(readOrder()!)),
      ),
    ),
    [order, setOrder] = S<LunchOrder | null>(readOrder),
    [used, Y] = S<string[]>([]);
  const [checkoutId, setCheckoutId] = S<number | null>(null);
  const [draft, setDraft] = S<number | null>(null);
  const delivery = React.useRef(page === 1 ? 1 : 0);
  const chatScroll = React.useRef<number | null>(null);
  const diaryScroll = React.useRef(0);
  React.useLayoutEffect(() => {
    if (page === 2 && content.current)
      content.current.scrollTop = order ? 0 : diaryScroll.current;
  }, [order]);
  const content = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const returning = page === 0 && delivery.current === 1;
    if (page < 2) delivery.current = page;
    const el = content.current;
    if (el)
      el.scrollTop =
        page === 0 && turns.length
          ? (chatScroll.current ?? el.scrollHeight)
          : 0;
    if (returning && activeId && activeId !== turns.at(-1)?.id)
      document
        .getElementById("turn-" + activeId)
        ?.scrollIntoView({ block: "nearest" });
  }, [page, turns.length]);
  const profileScroll = React.useRef(0);
  React.useLayoutEffect(() => {
    if (page === 3 && content.current)
      content.current.scrollTop = ranking ? 0 : profileScroll.current;
  }, [ranking, page]);
  const preferenceSheet = modal === "我的忌口" || modal === "饮食习惯";
  const shadeRef = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const viewport = window.visualViewport,
      shade = shadeRef.current;
    if (
      !preferenceSheet ||
      !viewport ||
      !shade ||
      !matchMedia("(max-width:600px), (hover:none) and (pointer:coarse)")
        .matches
    )
      return;
    const fit = () => {
      const bottom = shade.parentElement!.getBoundingClientRect().bottom;
      shade.style.bottom =
        Math.max(0, bottom - viewport.height - viewport.offsetTop) + "px";
    };
    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
      shade.style.bottom = "";
    };
  }, [preferenceSheet]);
  const pending = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const [selections, setSelections] = S<LunchOrder[]>([]);
  const workingLatest = React.useRef<Proposal | null>(null);
  const [viewIds, setViewIds] = S<number[] | null>(null);
  const diaryTarget = React.useRef<string | null>(null);
  React.useLayoutEffect(() => {
    if (page === 2 && !order && weekIndex === 0 && diaryTarget.current) {
      document
        .getElementById(diaryTarget.current)
        ?.scrollIntoView({ block: "center" });
      diaryTarget.current = null;
    }
  }, [page, order, weekIndex]);
  React.useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") M("");
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
    };
  }, [modal]);
  React.useEffect(() => {
    const change = () => {
      clearTimeout(pending.current);
      B(false);
      setCheckoutId(null);
      const current = readOrder();
      setOrder(current);
      if (current) setWeek(weeks.findIndex((w) => w.orders.includes(current)));
      setRanking(location.hash === "#me/ranking");
      P(read());
      M("");
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  function go(i: number) {
    clearTimeout(pending.current);
    B(false);
    setOrder(null);
    M("");
    setRanking(false);
    location.hash = ["agent", "proposal", "diary", "me", ""][i];
    P(i);
  }
  function send(i: number) {
    if (busy) return;
    setDraft(null);
    B(true);
    const prev = workingLatest.current ?? turns.at(-1);
    const patch = i >= 12 && !!prev;
    const filters = patch
      ? { ...prev.filters }
      : {
          ...fresh,
          t: [1, 8, 9].includes(i) ? 30 : 0,
          hi: { 2: 20, 9: 25, 10: 30 }[i] ?? 80,
          c: i === 10 ? "日料" : "全部",
        };
    if (i === 13) {
      filters.lo = Math.min(filters.lo, 30);
      filters.hi = 30;
    }
    const priority =
      i === 14 ? "price" : i === 15 ? "eta" : patch ? prev.priority : null;
    if (priority) filters.sort = "智能推荐";
    const skipped = patch ? [...prev.skipped] : [];
    if (i === 16 && prev) skipped.push(...prev.ids.slice(0, 3));
    const intent = patch ? prev.scene : i,
      wantNoodles = i === 12 || (patch && prev.noodle);
    const ids = recommend(filters, intent, wantNoodles, skipped, priority).map(
      (m) => m.i,
    );
    const turn: Proposal = {
      id: (prev?.id ?? 0) + 1,
      request: i >= 14 ? adjustments[i - 14] : labels[i],
      reply: ids.length
        ? replies[i]
        : "按当前条件，没有" +
          (i === 16 ? "其他" : "") +
          "合适的套餐。可以在提案里调整筛选。",
      filters,
      scene: intent,
      noodle: wantNoodles,
      ids,
      skipped,
      priority,
    };
    chatScroll.current = null;
    setTurns((history) => [...history, turn]);
    workingLatest.current = turn;
    activate(turn);
    pending.current = setTimeout(() => {
      B(false);
    }, 580);
  }
  function activate(t: Proposal) {
    setActiveId(t.id);
    F({ ...t.filters });
    U(t.scene);
    N(t.noodle);
    setViewIds(null);
  }
  function score(m: (typeof meals)[number], scene: number, noodle: boolean) {
    const has = (s: string) => Number(m.tags.includes(s));
    return (
      (noodle ? has("面条") * 20 : 0) +
      (!noodle && [8, 9].includes(scene) ? has("鱼肉") * 12 : 0) +
      ([3, 8, 11].includes(scene) ? has("少油") * 4 : 0) +
      (scene === 11 ? has("清淡") * 5 : 0) +
      (scene === 4
        ? -week.filter((id) => meals[id].c === m.c).length * 4 -
          week.filter((id) => meals[id].mainDishId === m.mainDishId).length * 8
        : 0) +
      (scene === 3 ? has("蔬菜") * 5 : 0) +
      (scene === 5 ? has("方便食用") * 8 : 0) +
      (scene === 1
        ? -m.t
        : scene === 2
          ? -m.p
          : scene === 6
            ? m.r * 30
            : scene === 7
              ? frequency(m.i) * 10
              : 0) +
      Number(
        habit.includes("优先有主食") &&
          ["面条", "米饭", "杂粮"].some((x) => m.tags.includes(x)),
      ) +
      Number(
        habit.includes("荤素搭配") &&
          ["鸡肉", "鱼肉", "牛肉"].some((x) => m.tags.includes(x)),
      ) +
      Number(habit.includes(m.c + "优先")) +
      Number(habit.includes("少油少炸")) * (has("少油") - has("油炸")) +
      Number(habit.includes("清淡优先")) * has("清淡") +
      Number(
        habit.includes("外国菜系优先") &&
          ["日料", "韩餐", "西餐"].includes(m.c),
      ) +
      Number(
        habit.includes("高蛋白质") &&
          ["鸡蛋", "鱼肉", "鸡肉", "牛肉"].some((x) => m.tags.includes(x)),
      ) +
      Math.max(
        -1.5,
        Math.min(
          1.5,
          [...completedOrders, ...selections]
            .filter((o) => o.meal.i === m.i)
            .reduce((n, o) => n + (votes[o.id] ?? 0), 0) * 1.5,
        ),
      ) +
      2 / (1 + Math.abs(budget - m.p - m.fee))
    );
  }
  function allowed(m: (typeof meals)[number]) {
    return (
      !ban.some((x) => m.ingredients.includes(x)) &&
      !(
        habit.includes(habits[0]) && m.mainDishId === latestMeal.meal.mainDishId
      )
    );
  }
  function recommend(
    f: typeof fresh,
    scene: number,
    noodle: boolean,
    skipped: number[],
    priority: Proposal["priority"] = null,
  ) {
    function match(m: (typeof meals)[number]) {
      if (noodle) return Number(m.tags.includes("面条"));
      if ([8, 9].includes(scene))
        return (
          Number(m.tags.includes("鱼肉")) * 2 +
          Number(scene === 8 && m.tags.includes("少油"))
        );
      if (scene === 3)
        return (
          Number(m.tags.includes("少油")) + Number(m.tags.includes("蔬菜"))
        );
      if (scene === 11) return Number(m.tags.includes("清淡"));
      if (scene === 5) return Number(m.tags.includes("方便食用"));
      if (scene === 4) return -week.filter((id) => meals[id].c === m.c).length;
      if (scene === 6) return m.r;
      return 0;
    }
    return meals
      .filter(
        (m) =>
          allowed(m) &&
          !skipped.includes(m.i) &&
          deliveredPrice(m) >= f.lo &&
          deliveredPrice(m) <= f.hi &&
          (!f.t || m.t <= f.t) &&
          (f.c === "全部" || f.c === m.c),
      )
      .sort((a, b) =>
        f.sort === "价格最低"
          ? deliveredPrice(a) - deliveredPrice(b)
          : f.sort === "配送最快"
            ? a.t - b.t
            : f.sort === "评分最高"
              ? b.r - a.r
              : match(b) - match(a) ||
                (priority === "price"
                  ? deliveredPrice(a) - deliveredPrice(b)
                  : priority === "eta"
                    ? a.t - b.t
                    : 0) ||
                score(b, scene, noodle) - score(a, scene, noodle),
      );
  }
  const active = turns.find((t) => t.id === activeId);
  const visibleMeals = (t: Proposal) =>
    t.ids.map((id) => meals[id]).filter(allowed);
  const list = active
    ? (viewIds ?? active.ids).map((id) => meals[id]).filter(allowed)
    : recommend(f, scene, noodle, []);
  const edit = (s: string) => {
      M(s);
      C("");
      T([...(s === "我的忌口" ? ban : habit)]);
    },
    panel = (s: string) => {
      D({ ...f });
      M(s);
    },
    btn = (s: string, fn: () => void, cl = "") => (
      <button key={s} className={cl} onClick={fn}>
        {s === "＋ 添加" ? (
          <>
            <Plus />
            添加
          </>
        ) : cl === "tag" ? (
          <>
            {s.slice(0, -2)}
            <Close />
          </>
        ) : (
          s
        )}
      </button>
    );
  const priceText = f.lo ? `¥${f.lo}–${f.hi}` : `¥${f.hi}以内`;
  const fish = !noodle && [8, 9].includes(scene);
  const hidden = (viewIds ?? active?.ids ?? []).filter((id) =>
    ban.some((x) => meals[id].ingredients.includes(x)),
  );
  const hiddenBy = ban.filter((x) =>
    hidden.some((id) => meals[id].ingredients.includes(x)),
  );
  const sortSummary =
    f.sort !== "智能推荐"
      ? "全部候选 · " + f.sort
      : (fish ? "优先鱼类 · " : "") +
        (active?.priority === "price"
          ? "同等匹配按含配送总价升序"
          : active?.priority === "eta"
            ? "同等匹配按送达时间升序"
            : "结合口味与用餐习惯");
  function reason(m: (typeof meals)[number]) {
    if (fish)
      return m.tags.includes("鱼肉")
        ? m.tags.includes("少油") && (scene === 8 || habit.includes("少油少炸"))
          ? "鱼类优先，也符合少油偏好。"
          : "符合本轮鱼类偏好。"
        : "其他备选：符合筛选条件，主菜为非鱼类。";
    if (noodle && m.tags.includes("面条")) return "符合这次换面条的需求。";
    if (scene === 5 && m.tags.includes("方便食用")) return "适合在工位食用。";
    if (habit.includes("少油少炸") && m.tags.includes("少油"))
      return "符合已备注的少油偏好。";
    if (habit.includes(habits[0]))
      return "与上次的" + latestMeal.items[0].name + "主菜不同。";
    return "符合当前筛选条件。";
  }
  const suggestions = ["高蛋白质", "外国菜系优先"].filter(
    (x) => !used.includes(x) && !habit.includes(x),
  );
  if (page === 4) return <MeituanHome offset={storeScroll} onEnter={() => { enteredAssistant.current = true; go(0); }} />;
  return (<>
    {checkoutId !== null && <Checkout meal={meals[checkoutId]} photo={img(checkoutId)}
      close={() => history.back()} showDiary={() => {
        setCheckoutId(null);
        history.replaceState(null, "", "#diary");
        go(2);
      }} />}
    <main data-page={page} style={checkoutId !== null ? {display:"none"} : undefined}>
      <header className="delivery-header">
        {page < 2 ? (
          <>
            {page === 1 ? (
              <button
                className="delivery-back"
                aria-label="返回对话"
                onClick={() => go(0)}
              >
                <ChevronLeft aria-hidden="true" />
              </button>
            ) : (
              <button className="delivery-back" aria-label="返回美团外卖首页" onClick={() => go(4)}><ChevronLeft aria-hidden="true" /></button>
            )}
            <strong>{pages[page]}</strong>
            <Ellipsis aria-hidden="true" />
          </>
        ) : page === 2 ? (
          <>
            {order ? (
              <button
                className="delivery-back"
                aria-label="返回午餐日记"
                onClick={() => go(2)}
              >
                <ChevronLeft />
              </button>
            ) : (
              <span />
            )}
            <strong>{order ? "订单详情" : "午餐日记"}</strong>
            {order ? <Headphones aria-hidden="true" /> : <span />}
          </>
        ) : (
          <>
            {ranking ? (
              <button
                className="delivery-back"
                aria-label="返回我的"
                onClick={() => {
                  if (history.state?.fromProfile) history.back();
                  else go(3);
                }}
              >
                <ChevronLeft />
              </button>
            ) : (
              <span />
            )}
            <strong>{ranking ? "我的用餐排行" : "我的"}</strong>
            <span />
          </>
        )}
      </header>
      <div className="app-content" ref={content} inert={!!modal}>
        {page === 0 ? (
          <>
            <div className="opening">
              <img src="/lunch-buddy.png" alt="米饭搭子" />
              <h1>
                今天午饭，我来安排
                <i className="rays" aria-hidden="true" />
              </h1>
            </div>
            <div className="greeting">
              <img src="/lunch-buddy.png" alt="" />
              <p>
                {lastMealLabel(latestMeal.date)}吃了{latestMeal.items[0].name}
                ，今天想怎么吃？
              </p>
            </div>
            <section className="scenarios">
              <h2>
                今天想怎么吃？
                <i className="rays" aria-hidden="true" />
              </h2>
              <div className="quick">
                {icons.map((Icon, i) => (
                  <button key={i} onClick={() => send(i + 1)}>
                    <span className={"tile tone" + i}>
                      <Icon />
                    </span>
                    <span>
                      <b>{labels[i + 1]}</b>
                      <small>
                        {
                          [
                            "优先快速送达",
                            "20元以内有主食",
                            "少油多蔬菜",
                            "尝点不一样的",
                            "气味小，方便吃",
                            "精选高品质好餐",
                          ][i]
                        }
                      </small>
                    </span>
                  </button>
                ))}
              </div>
              <button className="arrange" onClick={() => send(0)}>
                <WandSparkles />
                {labels[0]}
                <ChevronRight />
              </button>
            </section>
            {turns.map((t) => {
              const items = visibleMeals(t);
              return (
                <div className="chat-turn" id={"turn-" + t.id} key={t.id}>
                  <p className="bubble">{t.request}</p>
                  <div className="greeting">
                    <img src="/lunch-buddy.png" alt="午餐搭子" />
                    <p>{t.reply}</p>
                  </div>
                  <button
                    className="proposal-card"
                    disabled={busy}
                    onClick={() => {
                      chatScroll.current = content.current?.scrollTop ?? 0;
                      activate(t);
                      go(1);
                    }}
                  >
                    <b>
                      <Sparkles /> 今日午餐提案
                    </b>
                    <small>结合你的饮食习惯为你挑选 · {items.length}份</small>
                    <div className="proposal-images">
                      {items.slice(0, 3).map((m) => (
                        <img
                          key={m.i}
                          src={meals[m.i].image}
                          alt={m.name}
                        />
                      ))}
                    </div>
                    <span>
                      查看午餐提案 <ChevronRight />
                    </span>
                  </button>
                </div>
              );
            })}
            {turns.length > 0 && (
              <div className="follow-ups">
                <p>继续调整第 {turns.length} 份提案</p>
                {adjustments.map((x, i) => (
                  <button key={x} disabled={busy} onClick={() => send(i + 14)}>
                    {x}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : page === 1 ? (
          <>
            <div className="filters">
              <div>
                {[f.sort, f.c === "全部" ? "菜品分类" : f.c, "全部筛选"].map(
                  (x, i) => (
                    <button
                      key={i}
                      onClick={() => panel(["排序", "分类", "全部筛选"][i])}
                    >
                      {x}
                      {i === 2 ? <SlidersHorizontal /> : <ChevronDown />}
                    </button>
                  ),
                )}
              </div>
              {(f.lo > 0 || f.hi < 80 || f.t > 0) && (
                <div className="applied">
                  {(f.lo > 0 || f.hi < 80) &&
                    btn(priceText, () => panel("全部筛选"))}
                  {f.t > 0 && btn(f.t + "分钟内", () => panel("全部筛选"))}
                </div>
              )}
            </div>
            <aside>
              {sortSummary} · {list.length}份
            </aside>
            {!!hidden.length && (
              <p className="result-note">
                已按当前忌口（{hiddenBy.join("、")}）隐藏{hidden.length}份。
              </p>
            )}
            {list.map((m) => (
              <article className="meal" key={m.i}>
                {img(m.i)}
                <div>
                  <h3>{m.name}</h3>
                  {m.contents !== m.name && <p className="contents">
                    {m.contents.replaceAll("·", " ＋ ")}
                  </p>}
                  <small>
                    {m.shop} · 预计{m.t}分钟
                  </small>
                  <footer>
                    <small>含配送</small>
                    <strong>¥{deliveredPrice(m).toFixed(1)}</strong>
                    {btn(
                      "就吃它",
                      () => {
                        history.pushState(null, "", "#proposal/checkout");
                        setCheckoutId(m.i);
                      },
                      "red",
                    )}
                  </footer>
                </div>
                <div className="reason">
                  <Sparkles />
                  {reason(m)}
                </div>
              </article>
            ))}
            {!list.length && (
              <section>
                暂无符合条件的午餐。当前价格区间 ¥{f.lo}–{f.hi}
                {f.t ? "、" + f.t + "分钟内" : ""}
                {f.c !== "全部" ? "、" + f.c : ""}
                {ban.length ? "，同时避开" + ban.join("、") : ""}
                ；这些条件下没有可展示的组合。{" "}
                {btn("调整筛选", () => panel("全部筛选"))}
              </section>
            )}
          </>
        ) : page === 2 ? (
          order ? (
            <OrderDetail
              entry={order}
              rated={!!votes[order.id]}
              reorder={() => {
                K(order.meal.i);
                M("确认午餐");
              }}
            />
          ) : (
            <Diary
              selections={selections}
              index={weekIndex}
              change={setWeek}
              feedback={votes}
              vote={(id, v) =>
                Q((prev) => ({ ...prev, [id]: prev[id] === v ? 0 : v }))
              }
              open={(o) => {
                diaryScroll.current = content.current?.scrollTop ?? 0;
                location.hash = "diary/" + o.id;
                setOrder(o);
              }}
            />
          )
        ) : ranking ? (
          <section>
            <Ranking limit={rank.length} />
          </section>
        ) : (
          <>
            {["我的忌口", "饮食习惯", "午餐预算", "我的用餐排行"].map(
              (s) => (
                <section key={s}>
                  <h2>
                    {s}
                    {s === "我的用餐排行" && (
                      <button
                        className="right"
                        onClick={() => {
                          profileScroll.current =
                            content.current?.scrollTop ?? 0;
                          history.pushState(
                            { fromProfile: true },
                            "",
                            "#me/ranking",
                          );
                          setRanking(true);
                        }}
                      >
                        更多
                        <ChevronRight />
                      </button>
                    )}
                    {(s === "我的忌口" || s === "饮食习惯") && (
                      <button className="right" onClick={() => edit(s)}>
                        编辑
                      </button>
                    )}
                  </h2>
                  {s === "我的用餐排行" ? (
                    <>
                      <Ranking limit={3} />
                    </>
                  ) : s === "午餐预算" ? (
                    <>
                      <strong className="money">{budget}</strong> 元 / 餐左右
                      <input
                        type="range"
                        aria-label="单餐预算"
                        min="10"
                        max="80"
                        step="5"
                        value={budget}
                        onChange={(e) => V(+e.target.value)}
                      />
                      <div className="ends">
                        <span>¥10</span>
                        <span>¥80</span>
                      </div>
                    </>
                  ) : (
                    <>
                      {s === "饮食习惯" && (
                        <h4 className="noted-title">已备注的饮食习惯</h4>
                      )}
                      {(s === "我的忌口" ? ban : habit).map((x) =>
                        btn(
                          x + " ×",
                          () =>
                            s === "我的忌口"
                              ? X(ban.filter((k) => k !== x))
                              : H(habit.filter((k) => k !== x)),
                          "tag",
                        ),
                      )}
                      {s === "饮食习惯" && habit.some((x) => !habits.includes(x)) && (
                        <p>
                          <small>自定义备注已记录，仅预设习惯参与排序。</small>
                        </p>
                      )}
                      {s === "饮食习惯" && (
                        <div className="habit-insights">
                          <h4>
                            <Sparkles /> 根据你近期饮食总结：
                          </h4>
                          {!suggestions.length && (
                            <p>暂时没有新的饮食习惯发现</p>
                          )}
                          {suggestions.map((x) => (
                            <p key={x}>
                              <span>
                                {x}
                                <small className="habit-evidence">
                                  {x === "高蛋白质"
                                    ? "本周 " +
                                      weeks[0].orders.filter((o) =>
                                        o.meal.ingredients.includes("牛肉"),
                                      ).length +
                                      " 顿含牛肉"
                                    : "本周尝过" +
                                      [
                                        ...new Set(
                                          weeks[0].orders
                                            .map((o) => o.meal.c)
                                            .filter((c) =>
                                              ["西餐", "日料", "韩餐"].includes(
                                                c,
                                              ),
                                            ),
                                        ),
                                      ].join("、")}
                                </small>
                              </span>
                              {btn(
                                "采纳",
                                () => {
                                  H([...habit, x]);
                                  Y([...used, x]);
                                },
                                "right",
                              )}
                            </p>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </section>
              ),
            )}
          </>
        )}
      </div>
      {page === 0 && (
        <div className="composer">
          <button
            className="prompt"
            disabled={busy}
            onClick={() => M("选择预设需求")}
          >
            {draft === null ? "选一句今天的需求" : labels[draft]}
          </button>
          <button
            aria-label="发送需求"
            className="send"
            disabled={busy || draft === null}
            onClick={() => draft !== null && send(draft)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M20.8 2.7 2.9 9.6c-.9.4-.9 1.5.1 1.8l6 1.9 7.1-6.2-5.5 7.7 1.7 5.5c.3 1 1.5 1.1 2 .2l7.8-16.4c.5-1-.3-1.9-1.3-1.4Z"
              />
            </svg>
          </button>
        </div>
      )}

      {!(page === 2 && order) && (
        <nav>
          {[0, 2, 3].map((n, i) => (
            <button
              aria-current={(page < 2 ? 0 : page) === n ? "page" : undefined}
              className={(page < 2 ? 0 : page) === n ? "active" : ""}
              key={n}
              onClick={() => go(n === 0 && page > 1 ? delivery.current : n)}
            >
              <b>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 28 28"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {i === 0 ? (
                    <path d="M4 19v-5a10 10 0 0 1 19-4l2 5H14v6H8z M18 10h2" />
                  ) : i === 1 ? (
                    <>
                      <rect x="4.5" y="3" width="19" height="22" rx="4" />
                      <path d="M10 11h8m-8 6h7" />
                    </>
                  ) : (
                    <>
                      <circle cx="14" cy="14" r="11" />
                      <path d="M10 16q4 5 8 0" />
                    </>
                  )}
                </svg>
              </b>
              {["外卖", "午餐日记", "我的"][i]}
            </button>
          ))}
        </nav>
      )}
      {modal && (
        <div
          ref={shadeRef}
          className={
            "shade " +
            (["排序", "分类", "全部筛选"].includes(modal) ? "top" : "")
          }
          onClick={() => M("")}
        >
          <div
            className="sheet"
            role="dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>
              {modal}
              {
                <button
                  aria-label="关闭弹窗"
                  className="right"
                  onClick={() => M("")}
                >
                  <Close />
                </button>
              }
            </h2>
            {modal === "选择预设需求" ? (
              labels.slice(8, turns.length ? 14 : 12).map((x, i) => (
                <button
                  key={x}
                  className="sentence"
                  onClick={() => {
                    setDraft(i + 8);
                    M("");
                  }}
                >
                  <MessageCircle />
                  {x}
                  <ChevronRight />
                </button>
              ))
            ) : ["排序", "分类", "全部筛选"].includes(modal) ? (
              <>
                {modal === "全部筛选" && (
                  <>
                    <h4>
                      午餐价格 <small>含配送费</small>
                    </h4>
                    <div className="ends">
                      <b>¥{d.lo}</b>
                      <b>¥{d.hi}</b>
                    </div>
                    <div
                      className="dual"
                      style={
                        {
                          "--lo": d.lo * 1.25 + "%",
                          "--hi": d.hi * 1.25 + "%",
                        } as React.CSSProperties
                      }
                    >
                      {(["lo", "hi"] as const).map((k) => (
                        <input
                          key={k}
                          aria-label={k === "lo" ? "最低价格" : "最高价格"}
                          type="range"
                          min="0"
                          max="80"
                          value={d[k]}
                          style={{ zIndex: k === "lo" && d.hi === 80 ? 2 : 1 }}
                          onChange={(e) =>
                            D({
                              ...d,
                              [k]:
                                k === "lo"
                                  ? Math.min(+e.target.value, d.hi)
                                  : Math.max(+e.target.value, d.lo),
                            })
                          }
                        />
                      ))}
                    </div>
                    <h4>配送时间</h4>
                    {[0, 30, 40, 50].map((t) =>
                      btn(
                        t ? t + "分钟" : "不限",
                        () => D({ ...d, t }),
                        d.t === t ? "yellow" : "",
                      ),
                    )}
                  </>
                )}
                {modal === "分类" && (
                  <>
                    <h4>菜品分类</h4>
                    <div className="cuisine-options">{[
                      "全部",
                      "中餐",
                      "粉面",
                      "日料",
                      "西餐",
                      "轻食",
                    ].map((c) =>
                      btn(c, () => D({ ...d, c }), d.c === c ? "yellow" : ""),
                    )}</div>
                  </>
                )}
                {modal === "排序" && (
                  <>
                    <h4>综合排序</h4>
                    {["智能推荐", "价格最低", "配送最快", "评分最高"].map(
                      (sort) =>
                        btn(
                          sort,
                          () => D({ ...d, sort }),
                          d.sort === sort ? "yellow" : "",
                        ),
                    )}
                  </>
                )}
                <div className="actions">
                  {btn("重置", () => {
                    D({ ...fresh });
                  })}
                  {btn(
                    "完成",
                    () => {
                      F(d);
                      if (active) {
                        const ids = recommend(
                          d,
                          scene,
                          noodle,
                          active.skipped,
                          active.priority,
                        ).map((m) => m.i);
                        setViewIds(ids);
                        if (active.id === turns.at(-1)?.id)
                          workingLatest.current = {
                            ...active,
                            filters: { ...d },
                            ids,
                          };
                      }
                      M("");
                    },
                    "yellow",
                  )}
                </div>
              </>
            ) : ["我的忌口", "饮食习惯"].includes(modal) ? (
              <div className="pref-fields">
                <div className="pref-options">
                  {[
                    ...new Set(
                      modal === "我的忌口"
                        ? [
                            ...ban,
                            "香菜",
                            "洋葱",
                            "鱼肉",
                            "鸡蛋",
                            "牛肉",
                            "葱",
                            "鸡肉",
                          ]
                        : [...habit, ...habits],
                    ),
                  ].map((x) =>
                    btn(
                      x,
                      () =>
                        T(
                          sel.includes(x)
                            ? sel.filter((k) => k !== x)
                            : [...sel, x],
                        ),
                      sel.includes(x) ? "yellow" : "",
                    ),
                  )}
                </div>
                <input
                  aria-label="自定义名称"
                  placeholder="输入自定义名称"
                  value={custom}
                  onChange={(e) => C(e.target.value)}
                />
                {btn(
                  "保存",
                  () => {
                    const next = [
                      ...new Set([...sel, custom.trim()].filter(Boolean)),
                    ];
                    modal === "我的忌口" ? X(next) : H(next);
                    M("");
                  },
                  "primary",
                )}
              </div>
            ) : (
              <>
                <div className="summary">
                  {img(pick)}
                  <div>
                    <label className="shop">{meals[pick].shop}</label>
                    <h3>{meals[pick].name}</h3>
                    <small>{meals[pick].contents}</small>
                  </div>
                </div>
                {order && <p>上次实付 ¥{order.paid.toFixed(1)}</p>}
                <p>
                  本次餐品 ¥{meals[pick].p.toFixed(1)} ＋ 配送 ¥{meals[pick].fee.toFixed(1)}
                </p>
                <p>预计合计 ¥{deliveredPrice(meals[pick]).toFixed(1)}</p>
                {modal === "确认午餐" ? (
                  <div className="actions">
                    {btn("取消", () => M(""))}
                    {btn(
                      "模拟确认",
                      () => {
                        const record = selection(pick);
                        setSelections((prev) => [
                          record,
                          ...prev.filter((o) => o.id !== record.id),
                        ]);
                        M("已模拟选定今日午餐");
                      },
                      "yellow",
                    )}
                  </div>
                ) : (
                  <>
                    {btn("返回首页", () => go(0))}
                    {btn(
                      "查看午餐日记",
                      () => {
                        setWeek(0);
                        diaryTarget.current = "selected-" + pick;
                        go(2);
                      },
                      "yellow",
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </main>
  </>);
}
// Each fresh document starts at the storefront, including reopened assistant URLs.
if (location.hash) history.replaceState(null, "", location.pathname + location.search);
createRoot(document.getElementById("root")!).render(
  <IPhone17Frame>
    <AppShell />
  </IPhone17Frame>,
);
