import Button from "@/components/Base/Button";
import Lucide from "@/components/Base/Lucide";
import { createAxiosInstance } from "@/utils/axios";
import { paths } from "@/router/paths";
import { Empty, Spin } from "antd";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { useRouteParams } from "typesafe-routes/react-router";

type Nominee = { uuid: string; title: string; cover_image?: string; voteCount?: number; enabled: boolean };
type Category = { uuid: string; title: string; season_uuid: string | null; nominees?: Nominee[] };
type Season = { uuid: string; title: string; award_date: string };

const api = createAxiosInstance();
const count = (nominee: Nominee) => Number(nominee.voteCount || 0);

export default function AwardSummary() {
  const { seasonUuid } = useRouteParams(paths.administrator.awardingSummary);
  const navigate = useNavigate();
  const [season, setSeason] = useState<Season | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{ category: Category; nominees: Nominee[]; winner: Nominee } | null>(null);
  const [play, setPlay] = useState(0);
  const [readyToReveal, setReadyToReveal] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.get("/award-seasons"), api.get("/awards")]).then(([seasonsResult, categoriesResult]) => {
      if (!active) return;
      const selected = (seasonsResult.data?.data || []).find((item: Season) => item.uuid === seasonUuid) || null;
      setSeason(selected);
      setCategories((categoriesResult.data?.data || []).filter((item: Category) => item.season_uuid === seasonUuid));
      if (!selected) setError("Award season not found.");
    }).catch(() => { if (active) setError("Could not load award results."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [seasonUuid]);

  useEffect(() => {
    if (!preview) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setPreview(null); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [preview]);

  useEffect(() => {
    if (!preview) return;
    setReadyToReveal(false);
    setExiting(false);
    setRevealed(false);
    const timeout = window.setTimeout(() => setReadyToReveal(true), 5000);
    return () => window.clearTimeout(timeout);
  }, [preview, play]);

  useEffect(() => {
    if (!preview || !exiting) return;
    const timeout = window.setTimeout(() => setRevealed(true), 1000);
    return () => window.clearTimeout(timeout);
  }, [exiting, preview]);

  const results = useMemo(() => categories.map(category => {
    const nominees = [...(category.nominees || [])].sort((a, b) => count(b) - count(a) || a.title.localeCompare(b.title));
    const total = nominees.reduce((sum, nominee) => sum + count(nominee), 0);
    const winner = total > 0 && nominees.length && (nominees.length === 1 || count(nominees[0]) > count(nominees[1])) ? nominees[0] : null;
    return { category, nominees, total, winner };
  }), [categories]);

  return <div className="mt-8 pb-12">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-sm font-medium text-primary">Award results</p><h1 className="mt-1 text-2xl font-semibold">{season?.title || "Award summary"}</h1><p className="mt-1 text-slate-500">Vote totals by category · {season ? new Date(season.award_date).toLocaleDateString() : ""}</p></div>
      <Button onClick={() => navigate(paths.administrator.awardingDetail({ seasonUuid }).$)}><Lucide icon="ArrowLeft" className="mr-2 h-4 w-4" />Season detail</Button>
    </div>

    {loading ? <div className="flex justify-center py-20"><Spin size="large" /></div> : error ? <div className="box mt-6 p-6 text-danger">{error}</div> : !results.length ? <div className="box mt-6 p-10"><Empty description="No categories in this season" /></div> :
      <div className="mt-6 space-y-5">{results.map(({ category, nominees, total, winner }) => <section key={category.uuid} className="box overflow-hidden p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4"><div><h2 className="text-lg font-semibold">{category.title}</h2><p className="text-sm text-slate-500">{total} {total === 1 ? "vote" : "votes"} · {nominees.length} {nominees.length === 1 ? "nominee" : "nominees"}{total > 0 && !winner ? " · Tie for first place" : ""}</p></div><Button variant="primary" disabled={!winner} onClick={() => { if (winner) { setPreview({ category, nominees, winner }); setPlay(value => value + 1); } }}><Lucide icon="Play" className="mr-2 h-4 w-4" />Preview winner</Button></div>
        {nominees.length ? <div className="mt-4 space-y-3">{nominees.map((nominee, index) => <div key={nominee.uuid} className="flex items-center gap-4"><span className="w-6 text-center text-sm font-semibold text-slate-500">{index + 1}</span>{nominee.cover_image ? <img src={nominee.cover_image} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <div className="h-12 w-12 rounded-lg bg-slate-100" />}<div className="min-w-0 flex-1"><div className="flex justify-between gap-3 text-sm"><span className="truncate font-medium">{nominee.title}</span><span className="shrink-0 font-semibold">{count(nominee)} {count(nominee) === 1 ? "vote" : "votes"} <span className="font-normal text-slate-500">({total ? Math.round(count(nominee) / total * 100) : 0}%)</span></span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-primary" style={{ width: `${total ? count(nominee) / total * 100 : 0}%` }} /></div></div></div>)}</div> : <p className="py-6 text-center text-sm text-slate-500">No nominees yet.</p>}
      </section>)}</div>}

    {preview && <div role="dialog" aria-modal="true" aria-label={`Winner preview for ${preview.category.title}`} className="fixed inset-0 z-[100] select-none overflow-hidden bg-[#474243] text-white" style={{ userSelect: "none", WebkitUserSelect: "none" }}>
      <style>{`@keyframes awardReveal{0%{opacity:0;transform:translateY(45px) scale(.8);filter:blur(12px)}65%{opacity:1;filter:blur(0)}100%{opacity:1;transform:translateY(0) scale(1)}}@keyframes awardGlow{50%{transform:scale(1.12);opacity:.7}}@keyframes awardFall{0%{transform:translateY(-12vh) rotate(0);opacity:0}10%{opacity:1}100%{transform:translateY(110vh) rotate(720deg);opacity:0}}@keyframes awardScroll{to{transform:translateX(-50%)}}@keyframes awardBurst{0%{opacity:0;transform:translate(-50%,-50%) scale(.2) rotate(0)}15%{opacity:1}75%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--burst-x)),calc(-50% + var(--burst-y))) scale(1) rotate(var(--burst-rotate))}}@media(prefers-reduced-motion:reduce){.award-animated{animation:none!important}}`}</style>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#D75055_0%,#693c40_38%,#474243_78%)]" />
      <div key={play} className="relative flex h-full cursor-pointer flex-col items-center justify-center p-8 text-center" onDoubleClick={() => { if (readyToReveal && !exiting && !revealed) setExiting(true); }}>
        <div className="award-animated absolute h-[min(65vw,650px)] w-[min(65vw,650px)] rounded-full border border-[#B4FB7C]/30 bg-[#B4FB7C]/10 blur-3xl" style={{ animation: "awardGlow 4s ease-in-out infinite" }} />
        {revealed && Array.from({ length: 28 }, (_, index) => <span key={index} aria-hidden="true" className="award-animated absolute top-0 h-3 w-2" style={{ left: `${(index * 37) % 100}%`, background: index % 2 ? "#B4FB7C" : "#D75055", animation: `awardFall ${3 + index % 4}s linear ${index * 0.16}s infinite` }} />)}
        <div className="award-animated relative" style={{ animation: "awardReveal 1s ease-out both" }}><p className="text-sm uppercase tracking-[.45em] text-[#B4FB7C] sm:text-xl">{season?.title}</p><h2 className="mt-5 text-2xl font-semibold sm:text-5xl">{preview.category.title}</h2></div>
        {!revealed ? <div className="relative mt-12 w-full" style={{ opacity: exiting ? 0 : 1, transform: exiting ? "translateY(-28px) scale(.94)" : "none", transition: "opacity 1s ease-in-out, transform 1s ease-in-out" }} aria-live="off"><p className="text-sm uppercase tracking-[.5em] text-[#B4FB7C] sm:text-xl">The nominees</p><div className="mt-8 w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"><div className="award-animated flex w-max" style={{ animation: `awardScroll ${Math.max(8, preview.nominees.length * 3)}s linear infinite` }}>{[0, 1].map(copy => <div key={copy} className="flex shrink-0 gap-4 pr-4" aria-hidden={copy === 1}>{preview.nominees.map(nominee => <div key={nominee.uuid} className="flex w-64 shrink-0 flex-col items-center rounded-2xl border border-[#B4FB7C]/30 bg-[#474243]/70 p-5 shadow-xl sm:w-72">{nominee.cover_image ? <img src={nominee.cover_image} alt="" className="h-32 w-32 rounded-full border-2 border-[#B4FB7C]/60 object-cover sm:h-40 sm:w-40" /> : <div className="h-32 w-32 rounded-full bg-[#B4FB7C]/10 sm:h-40 sm:w-40" />}<p className="mt-5 line-clamp-2 text-xl font-semibold sm:text-2xl">{nominee.title}</p></div>)}</div>)}</div></div></div> :
          <div className="award-animated relative mt-12" style={{ animation: "awardReveal 1s ease-out both" }}><p className="text-sm uppercase tracking-[.5em] text-[#B4FB7C] sm:text-xl">And the winner is</p><div className="relative mx-auto mt-8 h-40 w-40 sm:h-56 sm:w-56"><div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">{Array.from({ length: 36 }, (_, index) => {
            const angle = index * Math.PI * 2 / 36;
            const distance = 145 + (index % 4) * 32;
            const kind = index % 3;
            return <span key={index} className={`award-animated absolute left-1/2 top-1/2 ${kind === 2 ? "h-3 w-2 rounded-sm" : "text-2xl sm:text-3xl"}`} style={{ "--burst-x": `${Math.cos(angle) * distance}px`, "--burst-y": `${Math.sin(angle) * distance}px`, "--burst-rotate": `${(index % 2 ? 1 : -1) * (360 + index * 13)}deg`, backgroundColor: kind === 2 ? (index % 2 ? "#D75055" : "#B4FB7C") : undefined, animation: `awardBurst ${1.7 + index % 4 * .2}s ease-out ${index % 5 * .045}s both` } as CSSProperties}>{kind === 0 ? "🎾" : kind === 1 ? "❄️" : null}</span>;
          })}</div>{preview.winner.cover_image ? <img src={preview.winner.cover_image} alt="" className="relative z-10 h-full w-full rounded-full border-4 border-[#B4FB7C] object-cover shadow-[0_0_60px_#B4FB7C70]" /> : <div className="relative z-10 h-full w-full rounded-full border-4 border-[#B4FB7C] bg-[#474243]" />}</div><h3 className="relative z-10 mt-7 text-4xl font-bold text-[#B4FB7C] sm:text-7xl">{preview.winner.title}</h3></div>}
      </div>
      <div className="absolute right-5 top-5 flex gap-2"><button className="rounded-lg bg-white/10 px-4 py-2 hover:bg-white/20" onClick={() => setPlay(value => value + 1)}>Replay</button><button className="rounded-lg bg-white/10 px-4 py-2 hover:bg-white/20" onClick={() => setPreview(null)}>Close</button></div>
    </div>}
  </div>;
}
