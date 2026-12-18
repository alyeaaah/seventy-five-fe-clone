import Button from "@/components/Base/Button";
import Lucide from "@/components/Base/Lucide";
import { createAxiosInstance } from "@/utils/axios";
import { paths } from "@/router/paths";
import { awardingIcons, awardingSeparator, dummyLegendPlayers } from "@/utils/faker";
import { imageResizerDimension } from "@/utils/helper";
import { Empty, Modal, Spin, message } from "antd";
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { useRouteParams } from "typesafe-routes/react-router";

type Nominee = { uuid: string; title: string; cover_image?: string; voteCount?: number; enabled: boolean; stepped_down?: boolean };
type Voter = { uuid: string; name: string; media_url?: string | null; invalid: boolean };

const previewImageUrl = (url: string, height = 320): string => {
  const resizedUrl = imageResizerDimension(url, height, "h");
  if (!/\.hei[cf](?:[?#]|$)/i.test(url)) return resizedUrl;
  return resizedUrl.replace(/(\/image\/upload\/)/, "$1f_jpg/");
};
type Category = { uuid: string; title: string; season_uuid: string | null; nominees?: Nominee[] };
type Season = { uuid: string; title: string; award_date: string };

const api = createAxiosInstance();
const count = (nominee: Nominee) => Number(nominee.voteCount || 0);
const scrollingIcons = [...awardingIcons, ...awardingIcons];
const randomTapeClipPath = () => {
  const edges = Array.from({ length: 9 }, (_, index) => ({
    x: (index / 8) * 100,
    top: Math.round(Math.random() * 10),
    bottom: 90 + Math.round(Math.random() * 10),
  }));
  const top = edges.map(({ x, top }) => `${x}% ${top}%`).join(", ");
  const bottom = edges.reverse().map(({ x, bottom }) => `${x}% ${bottom}%`).join(", ");
  return `polygon(${top}, ${bottom})`;
};

function FilmScratches() {
  const makeScratches = () => Array.from({ length: 7 }, () => {
    const x = Math.random() * 1000;
    const start = Math.random() * 200 - 80;
    const end = start + 260 + Math.random() * 520;
    return `M${x} ${start} L${x + (Math.random() - .5) * 4} ${start + (end - start) * .35} L${x + (Math.random() - .5) * 5} ${start + (end - start) * .7} L${x + (Math.random() - .5) * 5} ${end}`;
  });
  const [scratches, setScratches] = useState(makeScratches);

  useEffect(() => {
    const interval = window.setInterval(() => setScratches(makeScratches()), 160);
    return () => window.clearInterval(interval);
  }, []);

  return <svg aria-hidden="true" viewBox="0 0 1000 600" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-50">
    {scratches.map((path, index) => <path key={index} d={path} fill="none" stroke="#080808" strokeWidth={index % 3 === 0 ? "1.2" : ".6"} />)}
  </svg>;
}

function FilmGrunge() {
  const makeFrame = () => ({
    dust: Array.from({ length: 45 }, () => ({ x: Math.random() * 1000, y: Math.random() * 600, r: .5 + Math.random() * 2 })),
    grain: Array.from({ length: 180 }, () => ({ x: Math.random() * 1000, y: Math.random() * 600 })),
  });
  const [frame, setFrame] = useState(makeFrame);

  useEffect(() => {
    const interval = window.setInterval(() => setFrame(makeFrame()), 180);
    return () => window.clearInterval(interval);
  }, []);

  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-50">
    <style>{`@keyframes awardFilmGrungeFlicker{0%,100%{opacity:.7}18%{opacity:.95}19%{opacity:.5}53%{opacity:.85}54%{opacity:.6}82%{opacity:1}}@media(prefers-reduced-motion:reduce){.award-film-grunge{animation:none!important}}`}</style>
    <svg viewBox="0 0 1000 600" preserveAspectRatio="none" className="award-film-grunge h-full w-full" style={{ animation: "awardFilmGrungeFlicker 1.4s steps(1,end) infinite" }}>
      {frame.dust.map((dot, index) => <circle key={index} cx={dot.x} cy={dot.y} r={dot.r} fill="#080808" />)}
      {frame.grain.map((dot, index) => <rect key={index} x={dot.x} y={dot.y} width=".7" height=".7" fill="#080808" />)}
    </svg>
  </div>;
}

function AnalogDamage() {
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
    <style>{`@keyframes awardAnalogScan{to{transform:translateY(6px)}}@keyframes awardAnalogTrack{0%{top:-15%}100%{top:115%}}@keyframes awardAnalogStatic{0%,100%{opacity:.08;transform:translateX(0)}20%{opacity:.18;transform:translateX(-5px)}21%,65%{opacity:.05;transform:translateX(4px)}66%{opacity:.2;transform:translateX(-8px)}}@media(prefers-reduced-motion:reduce){.award-analog-animated{animation:none!important}}`}</style>
    <div className="award-analog-animated absolute inset-0 opacity-20" style={{ backgroundImage: "repeating-linear-gradient(to bottom, transparent 0px, transparent 3px, #080808 4px, transparent 6px)", animation: "awardAnalogScan 180ms linear infinite" }} />
    <div className="award-analog-animated absolute inset-x-0 h-[12%] opacity-30" style={{ backgroundImage: "linear-gradient(to bottom, transparent, #ffffff33 44%, #08080855 50%, transparent)", animation: "awardAnalogTrack 7s linear infinite" }} />
    <div className="award-analog-animated absolute inset-0" style={{ backgroundImage: "repeating-linear-gradient(93deg, transparent 0px, #ffffff55 1px, transparent 2px, transparent 11px)", animation: "awardAnalogStatic 1.3s steps(1,end) infinite" }} />
  </div>;
}

function NomineeBubbleGrid({ nominees, compact = false }: { nominees: Nominee[]; compact?: boolean }) {
  const legendImages = useMemo(() => {
    const images = [...new Set(dummyLegendPlayers)];
    for (let index = images.length - 1; index > 0; index--) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [images[index], images[randomIndex]] = [images[randomIndex], images[index]];
    }
    return images;
  }, []);
  const total = Math.max(13, nominees.length);
  const defaultColumns = total === 13 ? 5 : Math.ceil(Math.sqrt(total));
  const defaultRows = total === 13 ? 3 : Math.ceil(total / defaultColumns);
  const rowCount = compact ? Math.max(1, defaultRows - 2) : defaultRows;
  const columns = compact ? Math.ceil(total / rowCount) : defaultColumns;
  const rowLengths = Array<number>(rowCount).fill(Math.floor(total / rowCount));
  const centerFirst = Array.from({ length: rowCount }, (_, index) => index).sort((a, b) => Math.abs(a - (rowCount - 1) / 2) - Math.abs(b - (rowCount - 1) / 2));
  for (let index = 0; index < total % rowCount; index++) rowLengths[centerFirst[index]]++;

  // Nominees take the central cells first; decorative bubbles fill the outer cells.
  let positionIndex = 0;
  const positions = rowLengths.flatMap((length, rowIndex) => Array.from({ length }, (_, columnIndex) => {
    const x = (columnIndex - (length - 1) / 2) / columns;
    const y = (rowIndex - (rowCount - 1) / 2) / rowCount;
    return { index: positionIndex++, distance: x * x + y * y };
  })).sort((a, b) => a.distance - b.distance || a.index - b.index).map(position => position.index);
  const slots: (Nominee | null)[] = Array(total).fill(null);
  nominees.forEach((nominee, index) => { slots[positions[index]] = nominee; });
  let legendIndex = 0;
  const dummyImages = slots.map(nominee => nominee ? undefined : legendImages[legendIndex++]);
  let offset = 0;
  const rows = rowLengths.map(length => { const row = slots.slice(offset, offset + length); offset += length; return row; });

  return <div className={`relative z-20 mx-auto flex flex-col ${compact ? "h-full w-full justify-between" : ""}`} style={{ width: compact ? "100%" : `min(96vw, ${260 * columns}px, ${60 * columns / rows.length}vh)`, gap: compact ? "clamp(28px, 4vh, 48px)" : "clamp(2px, .6vw, 9px)" }}>
    {rows.map((row, rowIndex) => <div key={rowIndex} className={`flex items-center justify-center ${compact ? "min-h-0 w-full flex-1" : ""}`} style={{ gap: compact ? "clamp(10px, 1.2vw, 18px)" : "clamp(6px, 1vw, 14px)", transform: compact ? `translateX(${rowIndex % 2 ? 25 / columns : -25 / columns}%)` : total === 13 ? "none" : `translateX(${rowIndex % 2 ? 4 : -4}%)` }}>
      {row.map((nominee, index) => {
        const slotIndex = rowLengths.slice(0, rowIndex).reduce((sum, length) => sum + length, 0) + index;
        const seed = nominee ? [...nominee.uuid].reduce((value, character) => value + character.charCodeAt(0), slotIndex * 13) : slotIndex * 37 + total;
        const reference = nominees[slotIndex % nominees.length];
        const referenceSeed = [...reference.uuid].reduce((value, character) => value + character.charCodeAt(0), slotIndex % nominees.length * 13);
        const size = (nominee ? 120 + seed % 25 : (120 + referenceSeed % 25) * .55) * (compact ? .85 : 1);
        const arcId = `award-nominee-arc-${nominee?.uuid || slotIndex}`;
        return <div key={slotIndex} className="award-animated flex aspect-square shrink-0 items-center justify-center" style={{ width: compact ? `calc(${100 / columns}% - clamp(8px, 1vw, 16px))` : `${100 / columns}%`, "--drift-x": `${8 + seed % 10}px`, "--drift-y": `${6 + seed % 9}px`, "--drift-left": `${-(8 + seed % 10)}px`, "--drift-up": `${-(6 + seed % 9)}px`, animation: `awardDrift ${7 + seed % 5 * .7}s ease-in-out ${slotIndex * -.47}s infinite` } as CSSProperties}>
          <div aria-hidden={!nominee} className="award-animated relative flex aspect-square items-end justify-center overflow-hidden rounded-full bg-[#474243]" style={{ width: `${size}%`, backgroundColor: nominee ? undefined : "#0b0b0b", opacity: nominee ? 1 : .7, animation: `${nominee ? "awardBubble" : "awardBend"} ${5.2 + seed % 5 * .55}s ease-in-out ${slotIndex * -.38}s infinite` }}>
            {nominee?.cover_image && <img src={previewImageUrl(nominee.cover_image)} alt="" className="absolute inset-0 h-full w-full object-cover" />}
            {!nominee && dummyImages[slotIndex] && <img src={previewImageUrl(dummyImages[slotIndex])} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />}
            {nominee && <svg viewBox="0 0 100 100" aria-label={nominee.title} className="pointer-events-none absolute inset-0 z-10 h-full w-full">
              <defs><path id={arcId} d="M 8.15 36.4 A 44 44 0 1 0 91.85 36.4" /></defs>
              <text fill="#9CFE4C" stroke="#171717" strokeWidth="2.2" paintOrder="stroke" fontFamily="Krungthep" fontSize="9" fontWeight="700" letterSpacing=".7" textAnchor="middle" textLength={Math.min(155, nominee.title.length * 5.5)} lengthAdjust="spacingAndGlyphs">
                <textPath href={`#${arcId}`} startOffset="50%">{nominee.title.toUpperCase()}</textPath>
              </text>
            </svg>}
          </div>
        </div>;
      })}
    </div>)}
  </div>;
}

export default function AwardSummary() {
  const { seasonUuid } = useRouteParams(paths.administrator.awardingSummary);
  const navigate = useNavigate();
  const [season, setSeason] = useState<Season | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{ category: Category; nominees: Nominee[]; winner: Nominee } | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [previewFullscreen, setPreviewFullscreen] = useState(false);
  const [previewStage, setPreviewStage] = useState<"categories" | "intro" | "transition" | "category" | "end">("categories");
  const [play, setPlay] = useState(0);
  const [readyToReveal, setReadyToReveal] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [paperSplashCount, setPaperSplashCount] = useState(0);
  const [backgroundFlash, setBackgroundFlash] = useState<{ icon: string; x: number; y: number; size: number; id: number } | null>(null);
  const [voterNominee, setVoterNominee] = useState<Nominee | null>(null);
  const [selectedVoter, setSelectedVoter] = useState<Voter | null>(null);
  const [voterCategoryUuid, setVoterCategoryUuid] = useState("");
  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const [voters, setVoters] = useState<Voter[]>([]);
  const [votersLoading, setVotersLoading] = useState(false);
  const [votersError, setVotersError] = useState("");
  const introTapeShapes = useMemo(() => ({ categories: randomTapeClipPath(), nominees: randomTapeClipPath() }), [preview?.category.uuid, play]);

  useEffect(() => {
    const onFullscreenChange = () => setPreviewFullscreen(document.fullscreenElement === previewRef.current);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const togglePreviewFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await previewRef.current?.requestFullscreen();
    } catch { message.error("Could not change preview fullscreen mode."); }
  };

  const openVoters = async (categoryUuid: string, nominee: Nominee) => {
    setVoterCategoryUuid(categoryUuid);
    setVoterNominee(nominee);
    setSelectedVoter(null);
    setVoters([]);
    setVotersError("");
    setVotersLoading(true);
    try {
      const result = await api.get(`/awards/${categoryUuid}/nominees/${nominee.uuid}/voters`);
      setVoters(result.data?.data || []);
    } catch { setVotersError("Could not load voters."); }
    finally { setVotersLoading(false); }
  };

  const revokeVotes = async (scope: "category" | "season") => {
    if (!voterNominee || !voterCategoryUuid || !selectedVoter) return;
    setRevoking(true);
    try {
      await api.post(`/awards/${voterCategoryUuid}/nominees/${voterNominee.uuid}/revoke-votes`, { scope, voterUuid: selectedVoter.uuid });
      const [categoriesResult, votersResult] = await Promise.all([
        api.get("/awards"),
        api.get(`/awards/${voterCategoryUuid}/nominees/${voterNominee.uuid}/voters`),
      ]);
      setCategories((categoriesResult.data?.data || []).filter((item: Category) => item.season_uuid === seasonUuid));
      setVoters(votersResult.data?.data || []);
      setConfirmRevoke(false);
      setSelectedVoter(null);
      message.success("Votes revoked.");
    } catch { message.error("Could not revoke votes."); }
    finally { setRevoking(false); }
  };

  useEffect(() => {
    if (!preview || !awardingIcons.length) return;
    let timeout: number;
    let id = 0;
    const flash = () => {
      setBackgroundFlash({ icon: awardingIcons[Math.floor(Math.random() * awardingIcons.length)], x: 8 + Math.random() * 84, y: 8 + Math.random() * 84, size: 30 + Math.random() * 40, id: id++ });
      timeout = window.setTimeout(() => {
        setBackgroundFlash(null);
        timeout = window.setTimeout(flash, 200 + Math.random() * 1000);
      }, 80);
    };
    timeout = window.setTimeout(flash, 700);
    return () => { window.clearTimeout(timeout); setBackgroundFlash(null); };
  }, [preview]);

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

  useEffect(() => {
    if (!revealed) { setPaperSplashCount(0); return; }
    const startedAt = Date.now();
    let timeout = 0;
    const splash = () => {
      if (Date.now() - startedAt >= 10000) return;
      setPaperSplashCount(count => count + 1);
      timeout = window.setTimeout(splash, 220 + Math.random() * 320);
    };
    splash();
    return () => window.clearTimeout(timeout);
  }, [revealed, preview, play]);

  const results = useMemo(() => categories.map(category => {
    const nominees = [...(category.nominees || [])].sort((a, b) => count(b) - count(a) || a.title.localeCompare(b.title));
    const total = nominees.reduce((sum, nominee) => sum + count(nominee), 0);
    const eligible = nominees.filter(nominee => nominee.enabled && !nominee.stepped_down);
    const winner = eligible.length && count(eligible[0]) > 0 && (eligible.length === 1 || count(eligible[0]) > count(eligible[1])) ? eligible[0] : null;
    return { category, nominees, total, winner };
  }), [categories]);
  const previewable = useMemo(() => results.filter(result => result.winner), [results]);
  const introNominees = useMemo(() => {
    const seen = new Set<string>();
    return results.flatMap(result => result.nominees).filter(nominee => {
      const key = nominee.title.trim().toLocaleLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [results]);

  useEffect(() => {
    if (!preview) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPreview(null);
        return;
      }
      if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "ArrowUp") {
        if (previewStage !== "category") return;
        if (!revealed && !exiting) setExiting(true);
        return;
      }
      if (event.key === "ArrowDown") {
        if (previewStage !== "category") return;
        setPlay(value => value + 1);
        return;
      }
      if (previewStage === "categories") {
        if (event.key === "ArrowRight") setPreviewStage("intro");
        return;
      }
      if (previewStage === "intro") {
        if (event.key === "ArrowLeft") { setPreviewStage("categories"); return; }
        const next = previewable[0];
        if (event.key === "ArrowRight" && next?.winner) {
          setPreview({ category: next.category, nominees: next.nominees, winner: next.winner });
          setPreviewStage("transition");
        }
        return;
      }
      if (previewStage === "transition") {
        const currentIndex = previewable.findIndex(item => item.category.uuid === preview.category.uuid);
        if (event.key === "ArrowRight") {
          setPreviewStage("category");
          setPlay(value => value + 1);
        } else if (event.key === "ArrowLeft") {
          if (currentIndex <= 0) setPreviewStage("intro");
          else {
            const previous = previewable[currentIndex - 1];
            if (previous?.winner) setPreview({ category: previous.category, nominees: previous.nominees, winner: previous.winner });
            setPreviewStage("category");
            setPlay(value => value + 1);
          }
        }
        return;
      }
      if (previewStage === "end") {
        if (event.key === "ArrowLeft") {
          const last = previewable[previewable.length - 1];
          if (last?.winner) { setPreview({ category: last.category, nominees: last.nominees, winner: last.winner }); setPreviewStage("transition"); }
        }
        return;
      }
      const currentIndex = previewable.findIndex(item => item.category.uuid === preview.category.uuid);
      if (currentIndex < 0) return;
      const offset = event.key === "ArrowRight" ? 1 : -1;
      const next = previewable[currentIndex + offset];
      if (next?.winner) {
        setPreview({ category: next.category, nominees: next.nominees, winner: next.winner });
        setPreviewStage("transition");
      } else if (event.key === "ArrowRight" && previewStage === "category") {
        setPreviewStage("end");
      } else if (event.key === "ArrowLeft" && currentIndex === 0) {
        setPreviewStage("intro");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [preview, previewStage, previewable, revealed, exiting]);

  return <div className="mt-8 pb-12">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-sm font-medium text-primary">Award results</p><h1 className="mt-1 text-2xl font-semibold">{season?.title || "Award summary"}</h1><p className="mt-1 text-slate-500">Vote totals by category · {season ? new Date(season.award_date).toLocaleDateString() : ""}</p></div>
      <Button onClick={() => navigate(paths.administrator.awardingDetail({ seasonUuid }).$)}><Lucide icon="ArrowLeft" className="mr-2 h-4 w-4" />Season detail</Button>
    </div>

    {loading ? <div className="flex justify-center py-20"><Spin size="large" /></div> : error ? <div className="box mt-6 p-6 text-danger">{error}</div> : !results.length ? <div className="box mt-6 p-10"><Empty description="No categories in this season" /></div> :
      <div className="mt-6 space-y-5">{results.map(({ category, nominees, total, winner }) => <section key={category.uuid} className="box overflow-hidden p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4"><div><h2 className="text-lg font-semibold">{category.title}</h2><p className="text-sm text-slate-500">{total} {total === 1 ? "vote" : "votes"} · {nominees.length} {nominees.length === 1 ? "nominee" : "nominees"}{total > 0 && !winner ? " · Tie for first place" : ""}</p></div><Button variant="primary" disabled={!winner} onClick={() => { if (winner) { setPreview({ category, nominees, winner }); setPreviewStage("categories"); setPlay(value => value + 1); } }}><Lucide icon="Play" className="mr-2 h-4 w-4" />Preview winner</Button></div>
        {nominees.length ? <div className="mt-4 space-y-3">{nominees.map((nominee, index) => <button type="button" key={nominee.uuid} onClick={() => openVoters(category.uuid, nominee)} className="block w-full rounded-lg text-left transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary/40"><div className="flex items-center gap-4 p-2"><span className="w-6 text-center text-sm font-semibold text-slate-500">{index + 1}</span>{nominee.cover_image ? <img src={previewImageUrl(nominee.cover_image, 96)} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <div className="h-12 w-12 rounded-lg bg-slate-100" />}<div className="min-w-0 flex-1"><div className="flex justify-between gap-3 text-sm"><span className="flex min-w-0 items-center gap-2"><span className="truncate font-medium">{nominee.title}</span>{nominee.stepped_down && <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">Stepped down</span>}</span><span className="shrink-0 font-semibold">{count(nominee)} {count(nominee) === 1 ? "vote" : "votes"} <span className="font-normal text-slate-500">({total ? Math.round(count(nominee) / total * 100) : 0}%)</span></span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-primary" style={{ width: `${total ? count(nominee) / total * 100 : 0}%` }} /></div></div></div></button>)}</div> : <p className="py-6 text-center text-sm text-slate-500">No nominees yet.</p>}
      </section>)}</div>}

    <Modal open={!!voterNominee} title={voterNominee ? `Voters for ${voterNominee.title}` : "Voters"} footer={null} onCancel={() => setVoterNominee(null)}>
      {votersLoading ? <div className="flex justify-center py-8"><Spin /></div> : votersError ? <p className="py-6 text-center text-danger">{votersError}</p> : voters.length ? <div className="max-h-[55vh] space-y-2 overflow-y-auto">{voters.map((voter, index) => <div key={`${voter.uuid}-${index}`} className={`flex min-h-10 items-center gap-2 overflow-hidden rounded-lg border border-slate-100 ${voter.invalid ? "opacity-50" : ""}`}><div className="h-8 w-8 shrink-0 bg-slate-100">{voter.media_url ? <img src={previewImageUrl(voter.media_url, 96)} alt="" className="h-full w-full object-cover" onError={event => { event.currentTarget.style.visibility = "hidden"; }} /> : null}</div><p className="flex-1 truncate px-2 font-medium">{voter.name}</p>{voter.invalid && <span className="text-xs font-semibold text-danger">Invalid</span>}<Button className="mr-1" aria-label={`Report vote from ${voter.name}`} title="Report vote" onClick={() => { setSelectedVoter(voter); setConfirmRevoke(true); }}><Lucide icon="Flag" className="h-4 w-4 text-danger" /></Button></div>)}</div> : <p className="py-6 text-center text-slate-500">No voters yet.</p>}
    </Modal>
    <Modal open={confirmRevoke} title={selectedVoter ? `Action to revoke ${selectedVoter.name}'s vote` : "Revoke vote"} footer={null} onCancel={() => { setConfirmRevoke(false); setSelectedVoter(null); }}>
      <div className="flex flex-col gap-3 pt-2"><Button disabled={revoking} onClick={() => revokeVotes("category")}>Only this category</Button><Button disabled={revoking} onClick={() => revokeVotes("season")}>All category on this award</Button><Button variant="outline-secondary" disabled={revoking} onClick={() => setConfirmRevoke(false)}>Cancel</Button></div>
    </Modal>
    {preview && <div ref={previewRef} role="dialog" aria-modal="true" aria-label={`Winner preview for ${preview.category.title}`} className="fixed inset-0 z-[100] select-none overflow-hidden bg-[#a60705] text-white" style={{ userSelect: "none", WebkitUserSelect: "none" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&display=swap');@keyframes awardReveal{0%{opacity:0;transform:translateY(45px) scale(.8);filter:blur(12px)}65%{opacity:1;filter:blur(0)}100%{opacity:1;transform:translateY(0) scale(1)}}@keyframes awardWinnerTag{0%{opacity:0;transform:rotate(-12deg) scale(.3)}70%{opacity:1;transform:rotate(2deg) scale(1.65)}100%{opacity:1;transform:rotate(-2deg) scale(1.5)}}@keyframes awardTapeSeal{0%,100%{background-position:0% 50%;filter:brightness(1)}50%{background-position:100% 50%;filter:brightness(1.18)}}@keyframes awardGlow{50%{transform:scale(1.12);opacity:.7}}@keyframes awardFall{0%{transform:translateY(-12vh) rotate(0);opacity:0}10%{opacity:1}100%{transform:translateY(110vh) rotate(720deg);opacity:0}}@keyframes awardPaperSplash{0%{opacity:0;transform:translate(-50%,-50%) scale(.2) rotate(0)}12%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--paper-x)),calc(-50% + var(--paper-y))) scale(1) rotate(var(--paper-rotate))}}@keyframes awardBubble{0%,100%{transform:translateY(5px) scale(.82)}50%{transform:translateY(-10px) scale(1.12)}}@keyframes awardBend{0%,100%{transform:rotate(-5deg) skewX(-6deg) scale(.96,1.04);border-radius:46% 54% 55% 45%;background-color:#080808;box-shadow:inset 9px -12px 22px #52130e}50%{transform:rotate(5deg) skewX(6deg) scale(1.04,.96);border-radius:55% 45% 46% 54%;background-color:#17100f;box-shadow:inset -10px 12px 26px #b52a21}}@keyframes awardDrift{0%,100%{transform:translate(0,0)}25%{transform:translate(var(--drift-x),var(--drift-up))}50%{transform:translate(var(--drift-left),var(--drift-y))}75%{transform:translate(var(--drift-left),var(--drift-up))}}@keyframes awardBurst{0%{opacity:0;transform:translate(-50%,-50%) scale(.2) rotate(0)}15%{opacity:1}75%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--burst-x)),calc(-50% + var(--burst-y))) scale(1.7) rotate(var(--burst-rotate))}}@media(prefers-reduced-motion:reduce){.award-animated{animation:none!important}}`}</style>
      <style>{`@keyframes awardIconsScroll{to{transform:translateX(-50%)}}@keyframes awardIconsScrollRight{from{transform:translateX(-50%)}to{transform:translateX(0)}}@keyframes awardIconStorm{0%,77%,86%,100%{transform:translateY(0);filter:brightness(1);opacity:1;clip-path:inset(0)}78%{transform:translateY(var(--glitch-up));filter:brightness(2.3);clip-path:inset(0 0 55% 0)}79%{transform:translateY(var(--glitch-down));filter:brightness(.65);opacity:.65;clip-path:inset(45% 0 0 0)}80%{transform:translateY(0);filter:brightness(1.6);opacity:1;clip-path:inset(0)}81%{transform:translateY(var(--glitch-up));filter:brightness(2.6);opacity:1;clip-path:inset(15% 0 40% 0)}82%{transform:translateY(var(--glitch-down));filter:brightness(.8);opacity:.5;clip-path:inset(0)}83%{transform:translateY(var(--glitch-up));filter:brightness(2.2);opacity:1;clip-path:inset(55% 0 0 0)}84%{transform:translateY(0);filter:brightness(1);opacity:1;clip-path:inset(0)}}`}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: `url("${import.meta.env.BASE_URL}award-red-gravel.svg")`, backgroundRepeat: "repeat", backgroundSize: "128px 128px" }} />
      <FilmScratches />
      <FilmGrunge />
      <AnalogDamage />
      <style>{`@keyframes awardFlashCutoff{0%,99.9%{visibility:visible}100%{visibility:hidden}}`}</style>
      {backgroundFlash && <img key={backgroundFlash.id} src={backgroundFlash.icon} alt="" aria-hidden="true" draggable={false} className="pointer-events-none absolute z-0 object-contain opacity-50 brightness-0" style={{ left: `${backgroundFlash.x}%`, top: `${backgroundFlash.y}%`, width: `${backgroundFlash.size}vh`, height: `${backgroundFlash.size}vh`, transform: "translate(-50%, -50%)", animation: "awardFlashCutoff 80ms linear forwards" }} />}
      {previewStage === "category" && revealed && <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">{Array.from({ length: paperSplashCount }, (_, burstIndex) => Array.from({ length: 22 }, (_, index) => {
        const seed = (burstIndex * 97 + index * 53) % 997;
        const angle = (index / 22 + burstIndex * .381966) * Math.PI * 2;
        const distance = 180 + seed % 420;
        const paperColors = ["#9CFE4C", "#D75055", "#FFD166", "#FFFFFF"];
        return <span key={`${burstIndex}-${index}`} className="award-animated absolute left-1/2 top-1/2 rounded-[1px]" style={{ width: `${12 + seed % 13}px`, height: `${20 + seed % 21}px`, backgroundColor: paperColors[seed % paperColors.length], "--paper-x": `${Math.cos(angle) * distance}px`, "--paper-y": `${Math.sin(angle) * distance}px`, "--paper-rotate": `${(seed % 2 ? 1 : -1) * (360 + seed % 900)}deg`, animation: `awardPaperSplash ${1 + seed % 8 * .12}s cubic-bezier(.1,.65,.25,1) ${seed % 10 * .018}s both` } as CSSProperties} />;
      }))}</div>}
      <div className="pointer-events-none absolute inset-x-0 top-[40%] z-0 overflow-hidden opacity-80" aria-hidden="true">
        <div className="award-animated flex w-max items-center" style={{ animation: "awardIconsScrollRight 45s linear infinite" }}>
          {[0, 1].map(copy => <div key={copy} className="flex shrink-0 items-center gap-5 pr-5 sm:gap-9 sm:pr-9">
            {scrollingIcons.map((icon, index) => <Fragment key={`${copy}-${index}-${icon}`}>
              <img src={icon} alt="" draggable={false} className="award-animated h-10 w-[clamp(56px,11vw,120px)] shrink-0 object-contain sm:h-16 lg:h-20" style={{ "--glitch-up": `${-(6 + (index * 17 + copy * 29) % 9)}px`, "--glitch-down": `${4 + (index * 17 + copy * 29) % 7}px`, animation: `awardIconStorm ${5.4 + (index * 17 + copy * 29) % 5 * .61}s steps(1,end) ${-((index * 17 + copy * 29) % 13) * .57}s infinite` } as CSSProperties} />
              <img src={awardingSeparator[index % awardingSeparator.length]} alt="" draggable={false} className={`h-8 w-[clamp(20px,4vw,48px)] shrink-0 object-contain sm:h-12 ${index % 2 === 0 ? "rotate-90" : ""}`} />
            </Fragment>)}
          </div>)}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-0 overflow-hidden opacity-80 sm:bottom-6" aria-hidden="true">
        <div className="award-animated flex w-max items-center" style={{ animation: "awardIconsScroll 45s linear infinite" }}>
          {[0, 1].map(copy => <div key={copy} className="flex shrink-0 items-center gap-5 pr-5 sm:gap-9 sm:pr-9">
            {scrollingIcons.map((icon, index) => <Fragment key={`${index}-${icon}`}>
              <img src={icon} alt="" draggable={false} className="award-animated h-12 w-[clamp(64px,14vw,150px)] shrink-0 object-contain sm:h-20 lg:h-28" style={{ "--glitch-up": `${-(6 + (index * 17 + copy * 29) % 9)}px`, "--glitch-down": `${4 + (index * 17 + copy * 29) % 7}px`, animation: `awardIconStorm ${5.4 + (index * 17 + copy * 29) % 5 * .61}s steps(1,end) ${-((index * 17 + copy * 29) % 13) * .57}s infinite` } as CSSProperties} />
              <img src={awardingSeparator[index % awardingSeparator.length]} alt="" draggable={false} className={`h-10 w-[clamp(22px,5vw,64px)] shrink-0 object-contain sm:h-16 ${index % 2 === 0 ? "rotate-90" : ""}`} />
            </Fragment>)}
          </div>)}
        </div>
      </div>
      <div key={play} className={`relative z-10 flex h-full cursor-pointer flex-col items-center px-5 pt-[2.8rem] text-center sm:px-8 sm:pt-[3.5rem] ${previewStage === "intro" ? "pb-0" : "pb-20 sm:pb-28"}`} onDoubleClick={() => { if (previewStage === "category" && readyToReveal && !exiting && !revealed) setExiting(true); }}>
        {previewStage === "categories" && <div className="award-animated flex min-h-0 w-full max-w-7xl flex-1 flex-col items-center" style={{ animation: "awardReveal 1s ease-out both" }}><div className="flex items-center gap-5"><img src="https://res.cloudinary.com/doqyrkqgw/image/upload/v1797420134/sf-award_ls7x4m.png" alt="Seventy Five Awards" className="h-20 w-auto object-contain brightness-0 sm:h-32" /><div className="text-left"><h2 className="text-3xl font-bold text-black sm:text-6xl" style={{ fontFamily: "Krungthep" }}>{season?.title || "Award preview"}</h2><p className="mt-2 inline-block px-4 py-2 font-bold uppercase tracking-[.3em] text-black shadow-[0_5px_0_#6c9f36]" style={{ backgroundColor: "#9CFE4C", backgroundImage: "repeating-linear-gradient(135deg, transparent 0 10px, #ffffff44 10px 15px)", backgroundSize: "200% 200%", clipPath: introTapeShapes.categories, transform: "rotate(-2deg)", animation: "awardTapeSeal 2s ease-in-out infinite" }}>Award categories</p></div></div><div className="mt-8 grid w-full flex-1 grid-cols-2 content-center gap-4 overflow-y-auto p-2 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">{results.map((item, index) => <div key={item.category.uuid} className="relative flex min-h-28 items-center border border-[#9CFE4C]/60 bg-black/40 p-4 text-left shadow-[5px_5px_0_#9CFE4C55] sm:min-h-36 sm:p-6"><span className="absolute -left-2 -top-3 rotate-[-5deg] bg-[#9CFE4C] px-2 py-1 text-xs font-bold text-black">{String(index + 1).padStart(2, "0")}</span><h3 className="text-base font-bold leading-snug text-white sm:text-xl" style={{ fontFamily: "Krungthep" }}>{item.category.title}</h3></div>)}</div></div>}
        {previewStage === "intro" && <div className="award-animated relative flex min-h-0 w-full max-w-7xl flex-1 flex-col items-center" style={{ animation: "awardReveal 1s ease-out both" }}><div className="flex items-center gap-5"><img src="https://res.cloudinary.com/doqyrkqgw/image/upload/v1797420134/sf-award_ls7x4m.png" alt="Seventy Five Awards" className="h-20 w-auto object-contain brightness-0 sm:h-32" /><div className="text-left"><h2 className="text-3xl font-bold text-black sm:text-6xl" style={{ fontFamily: "Krungthep" }}>{season?.title || "Award preview"}</h2><p className="mt-2 inline-block px-4 py-2 font-bold uppercase tracking-[.3em] text-black shadow-[0_5px_0_#6c9f36]" style={{ backgroundColor: "#9CFE4C", backgroundImage: "repeating-linear-gradient(135deg, transparent 0 10px, #ffffff44 10px 15px)", backgroundSize: "200% 200%", clipPath: introTapeShapes.nominees, transform: "rotate(-2deg)", animation: "awardTapeSeal 2s ease-in-out infinite" }}>The nominees</p></div></div><div className="mt-4 grid min-h-0 w-full flex-1 grid-cols-1"><div className="flex h-full min-h-0 items-center justify-center overflow-visible py-10 sm:py-16"><NomineeBubbleGrid nominees={introNominees} compact /></div></div></div>}
        {previewStage === "transition" && <div className="award-animated flex h-full flex-col items-center justify-center text-center" style={{ animation: "awardReveal 1s ease-out both" }}><style>{`@keyframes awardTapeSeal{0%,100%{background-position:0% 50%;filter:brightness(1)}50%{background-position:100% 50%;filter:brightness(1.18)}}`}</style><img src="https://res.cloudinary.com/doqyrkqgw/image/upload/v1797420134/sf-award_ls7x4m.png" alt="Seventy Five Awards" className="mb-16 h-[calc(11rem+100px)] w-auto object-contain brightness-0 sm:mb-20 sm:h-[calc(16rem+100px)] lg:h-[calc(18rem+100px)]" /><p className="award-animated mt-0 inline-block px-5 py-2.5 text-lg font-bold uppercase tracking-[.25em] text-black shadow-[0_6px_0_#6c9f36] sm:text-2xl" style={{ backgroundColor: "#9CFE4C", backgroundImage: "repeating-linear-gradient(135deg, transparent 0 12px, #ffffff33 12px 18px)", backgroundSize: "200% 200%", clipPath: "polygon(0 0, 8% 5%, 15% 0, 23% 5%, 31% 0, 39% 5%, 47% 0, 55% 5%, 63% 0, 71% 5%, 79% 0, 87% 5%, 95% 0, 100% 5%, 97% 95%, 89% 100%, 81% 95%, 73% 100%, 65% 95%, 57% 100%, 49% 95%, 41% 100%, 33% 95%, 25% 100%, 17% 95%, 9% 100%, 0 95%)", transform: "rotate(-2deg)", animation: "awardTapeSeal 2s ease-in-out infinite" }}>Up next:</p><h2 className="mt-8 max-w-5xl text-5xl font-bold leading-tight text-[#9CFE4C] sm:text-8xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>{preview.category.title}</h2></div>}
        {previewStage === "end" && <div className="award-animated flex h-full w-screen max-w-none flex-col items-center" style={{ animation: "awardReveal 1s ease-out both" }}><style>{`@keyframes awardWinnersScroll{to{transform:translateX(-50%)}}`}</style><img src="https://res.cloudinary.com/doqyrkqgw/image/upload/v1797420134/sf-award_ls7x4m.png" alt="Seventy Five Awards" className="h-20 w-auto object-contain brightness-0 sm:h-32" /><h2 className="mt-4 text-4xl font-bold text-black sm:text-7xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>The Winners</h2><div className="mt-8 flex min-h-0 w-full flex-1 flex-col justify-center gap-8 overflow-hidden">{[0, 1].map(rowIndex => { const items = previewable.filter((_, index) => index % 2 === rowIndex); const repeated = [...items, ...items]; return <div key={rowIndex} className="w-full overflow-hidden"><div className="award-animated flex w-max gap-5 pr-5" style={{ animation: `awardWinnersScroll ${Math.max(18, repeated.length * 5)}s linear infinite`, animationDirection: rowIndex === 0 ? "normal" : "reverse" }}>{repeated.map((item, index) => <div key={`${item.category.uuid}-${index}`} className="flex min-h-72 w-56 shrink-0 flex-col justify-center rounded-2xl border border-[#9CFE4C]/60 bg-black/35 p-4 text-center sm:w-64"><div className="mx-auto h-24 w-24 overflow-hidden rounded-full border-4 border-[#9CFE4C] sm:h-32 sm:w-32">{item.winner?.cover_image && <img src={previewImageUrl(item.winner.cover_image, 320)} alt="" className="h-full w-full object-cover" />}</div><p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#9CFE4C]">{item.category.title}</p><p className="mt-2 text-xl font-bold text-white" style={{ fontFamily: "Krungthep" }}>{item.winner?.title}</p></div>)}</div></div>; })}</div><p className="mt-3 text-sm font-bold uppercase tracking-[.2em] text-[#9CFE4C]">End of awards · Press ← to revisit</p></div>}
        {previewStage === "category" && <>
        {revealed && Array.from({ length: 28 }, (_, index) => <span key={index} aria-hidden="true" className="award-animated absolute top-0 h-3 w-2" style={{ left: `${(index * 37) % 100}%`, background: index % 2 ? "#B4FB7C" : "#D75055", animation: `awardFall ${3 + index % 4}s linear ${index * 0.16}s infinite` }} />)}
        <div className="award-animated relative flex w-full max-w-5xl shrink-0 items-center justify-center gap-5 sm:gap-8" style={{ animation: "awardReveal 1s ease-out both" }}>
          <img src="https://res.cloudinary.com/doqyrkqgw/image/upload/v1797420134/sf-award_ls7x4m.png" alt="Seventy Five Awards" className="h-20 w-auto max-w-[30%] object-contain brightness-0 sm:h-32 lg:h-40" />
          <div className="max-w-[68%] text-left">
            <h2 className="text-3xl font-semibold leading-tight tracking-wide text-black sm:text-6xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>{preview.category.title}</h2>
            <p className="mt-3 inline-block bg-[#B4FB7C] px-5 py-2 text-base font-bold uppercase tracking-[.3em] text-black sm:text-xl" style={{ transform: revealed ? "rotate(-2deg) scale(1.5)" : "rotate(-2deg)", animation: revealed ? "awardWinnerTag .9s cubic-bezier(.2,.8,.2,1) both" : undefined, clipPath: "polygon(0 9%, 4% 0, 94% 3%, 100% 0, 97% 48%, 100% 100%, 5% 96%, 0 100%, 3% 52%)" }}>{revealed ? "Winner" : "The nominees"}</p>
          </div>
        </div>
        {!revealed ? <div className="relative mt-0 flex min-h-0 w-full flex-1 items-center justify-center" style={{ opacity: exiting ? 0 : 1, transform: exiting ? "translateY(-28px) scale(.94)" : "none", transition: "opacity 1s ease-in-out, transform 1s ease-in-out" }} aria-live="off"><NomineeBubbleGrid nominees={preview.nominees} /></div> :
          <div className="award-animated relative mt-4 flex min-h-0 flex-col items-center" style={{ animation: "awardReveal 1s ease-out both" }}><div className="relative mx-auto h-[40vh] w-[40vh] max-h-[65vw] max-w-[65vw]"><div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">{Array.from({ length: 52 }, (_, index) => {
            const angle = index * Math.PI * 2 / 52;
            const distance = 220 + (index % 4) * 50;
            const kind = index % 3;
            return <span key={index} className={`award-animated absolute left-1/2 top-1/2 ${kind === 2 ? "h-4 w-3 rounded-sm" : "text-4xl sm:text-5xl"}`} style={{ "--burst-x": `${Math.cos(angle) * distance}px`, "--burst-y": `${Math.sin(angle) * distance}px`, "--burst-rotate": `${(index % 2 ? 1 : -1) * (360 + index * 13)}deg`, backgroundColor: kind === 2 ? (index % 2 ? "#D75055" : "#B4FB7C") : undefined, animation: `awardBurst ${1.7 + index % 4 * .2}s ease-out ${index % 5 * .045}s both` } as CSSProperties}>{kind === 0 ? "🎾" : kind === 1 ? "❄️" : null}</span>;
          })}</div>{preview.winner.cover_image ? <img src={previewImageUrl(preview.winner.cover_image, 640)} alt="" className="relative z-10 h-full w-full rounded-full border-4 border-[#B4FB7C] object-cover shadow-[0_0_60px_#B4FB7C70]" /> : <div className="relative z-10 h-full w-full rounded-full border-4 border-[#B4FB7C] bg-[#474243]" />}</div><h3 className="relative z-10 mt-7 text-4xl font-bold text-[#B4FB7C] sm:text-7xl" style={{ fontFamily: "Krungthep" }}>{preview.winner.title}</h3></div>}
        </>}
      </div>
      <div className="absolute right-5 top-5 z-20 flex gap-2">{previewStage === "category" && <button className="rounded-lg bg-white/10 px-4 py-2 hover:bg-white/20" onClick={() => setPlay(value => value + 1)}>Replay</button>}<button aria-label={previewFullscreen ? "Exit fullscreen" : "Enter fullscreen"} title={previewFullscreen ? "Exit fullscreen" : "Fullscreen"} className="rounded-lg bg-white/10 p-2 hover:bg-white/20" onClick={togglePreviewFullscreen}><Lucide icon={previewFullscreen ? "Minimize" : "Maximize"} className="h-5 w-5" /></button>{!previewFullscreen && <button className="rounded-lg bg-white/10 px-4 py-2 hover:bg-white/20" onClick={() => setPreview(null)}>Close</button>}</div>
    </div>}
  </div>;
}
