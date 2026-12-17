import Button from "@/components/Base/Button";
import Lucide from "@/components/Base/Lucide";
import { createAxiosInstance } from "@/utils/axios";
import { useToast } from "@/components/Toast/ToastContext";
import { Empty, Spin, Popconfirm } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRouteParams } from "typesafe-routes/react-router";
import { paths } from "@/router/paths";
import moment from "moment";

type Nominee = { uuid: string; title: string; description?: string; cover_image: string; enabled: boolean; stepped_down?: boolean; voteCount?: number; players?: { player: { uuid: string; name: string } }[] };
type Category = { uuid: string; title: string; description: string; nominees?: Nominee[] };
type Season = { uuid: string; title: string; cover_image: string; voting_start_at: string; voting_end_at: string; award_date: string; categories?: Category[] };
const api = createAxiosInstance();

export function PlayerAwarding() {
  const navigate = useNavigate();
  const { seasonUuid } = useRouteParams(paths.player.awarding);
  const { showNotification } = useToast();
  const [season, setSeason] = useState<Season | null>(null);
  const [myVotes, setMyVotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [votingFor, setVotingFor] = useState("");
  const [categoryIndex, setCategoryIndex] = useState(0);
  useEffect(() => {
    let active = true;
    Promise.all([api.get("/public/award-seasons/upcoming"), api.get(`/award-seasons/${seasonUuid}/my-votes`)]).then(([seasonsResponse, votesResponse]) => {
      if (!active) return;
      const found = (seasonsResponse.data?.data || []).find((item: Season) => item.uuid === seasonUuid);
      setSeason(found || null);
      const votes: Record<string, string> = {};
      (votesResponse.data?.data || []).forEach((vote: any) => { votes[vote.category_uuid] = vote.nominee_uuid; });
      setMyVotes(votes);
    }).catch((error: any) => {
      if (active) showNotification({ duration: 3500, text: error?.message || "Could not load award season", icon: "XCircle", variant: "danger" });
    }).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [seasonUuid]);

  const vote = async (category: Category, nominee: Nominee) => {
    setVotingFor(nominee.uuid);
    try {
      await api.post(`/awards/${category.uuid}/nominees/${nominee.uuid}/vote`);
      setMyVotes(current => ({ ...current, [category.uuid]: nominee.uuid }));
      showNotification({ duration: 3000, text: `Your vote for ${nominee.title} has been recorded`, icon: "Check", variant: "success" });
    } catch (error: any) {
      showNotification({ duration: 3500, text: error?.message || "Could not record your vote", icon: "XCircle", variant: "danger" });
      if (error?.message?.includes("already voted")) setMyVotes(current => ({ ...current, [category.uuid]: "submitted" }));
    } finally { setVotingFor(""); }
  };

  const continueAfterVote = () => {
    if (categoryIndex < categories.length - 1) {
      setCategoryIndex(index => index + 1);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (loading) return <div className="flex justify-center py-24"><Spin size="large" /></div>;
  if (!season) return <div className="py-16"><Empty description="This award season is not available"><Button onClick={() => navigate(paths.player.home)}>Back to dashboard</Button></Empty></div>;
  const now = Date.now();
  const votingOpen = now >= new Date(season.voting_start_at).getTime() && now <= new Date(season.voting_end_at).getTime();
  const categories = season.categories || [];
  const activeCategory = categories[categoryIndex];
  const votedCategoryCount = categories.filter(category => !!myVotes[category.uuid]).length;
  const hasVotedInAllCategories = categories.length > 0 && votedCategoryCount === categories.length;
  return <div className="mx-auto max-w-6xl py-6">
    <Button className="mb-5" onClick={() => navigate(paths.player.home)}><Lucide icon="ArrowLeft" className="mr-2 h-4 w-4" />Dashboard</Button>
    <header className="overflow-hidden rounded-2xl bg-white shadow-sm"><img src={season.cover_image} alt={season.title} className="h-56 w-full object-cover md:h-72" /><div className="p-6"><div className="text-sm font-semibold uppercase tracking-wide text-amber-700">Awarding season</div><h1 className="mt-1 text-3xl font-bold">{season.title}</h1><p className="mt-3 text-slate-600">Voting: {moment(season.voting_start_at).format("D MMM YYYY, h:mm A")} – {moment(season.voting_end_at).format("D MMM YYYY, h:mm A")}</p><p className="mt-1 text-slate-600">Award date: {moment(season.award_date).format("D MMMM YYYY")}</p><div className={`mt-4 inline-flex rounded-full px-3 py-1 text-sm font-medium ${votingOpen ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{votingOpen ? "Voting is open" : now < new Date(season.voting_start_at).getTime() ? "Voting has not started" : "Voting is closed"}</div></div></header>
    {hasVotedInAllCategories && <div role="status" className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"><Lucide icon="BadgeCheck" className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" /><div><p className="font-semibold">You’ve voted in every category</p><p className="mt-1 text-sm text-emerald-800">Thanks for taking part in {season.title}. Your votes have been recorded.</p></div></div>}
    <div className="mt-6">{activeCategory ? <section key={activeCategory.uuid} className="rounded-2xl bg-white p-2 shadow-sm md:p-6">
      <div className="mb-5 flex items-center justify-between gap-2"><Button aria-label="Previous category" className="!shrink-0 !rounded-full !p-2" disabled={categoryIndex === 0} onClick={() => setCategoryIndex(index => Math.max(0, index - 1))}><Lucide icon="ChevronLeft" className="h-5 w-5" /></Button><div className="min-w-0 flex-1 text-center"><div className="truncate text-xs font-medium uppercase tracking-wide text-slate-400">Category {categoryIndex + 1} of {categories.length} · {votedCategoryCount} voted</div><div className="mt-2 overflow-x-auto px-1"><div className="flex min-w-max justify-center gap-1.5">{categories.map((category, index) => <button key={category.uuid} aria-label={`${category.title}${myVotes[category.uuid] ? ", vote recorded" : ""}`} onClick={() => setCategoryIndex(index)} className={`h-2.5 shrink-0 rounded-full transition-all ${index === categoryIndex ? "w-7 bg-emerald-700" : myVotes[category.uuid] ? "w-2.5 bg-emerald-500" : "w-2.5 bg-slate-300 hover:bg-slate-400"}`} />)}</div></div></div><Button aria-label="Next category" className="!shrink-0 !rounded-full !p-2" disabled={categoryIndex === categories.length - 1} onClick={() => setCategoryIndex(index => Math.min(categories.length - 1, index + 1))}><Lucide icon="ChevronRight" className="h-5 w-5" /></Button></div>
      <h2 className="text-xl font-bold">{activeCategory.title}</h2><p className="mt-1 text-slate-500">{activeCategory.description}</p><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{activeCategory.nominees?.map(nominee => {
        const selectedVote = myVotes[activeCategory.uuid];
        const voted = !!selectedVote;
        const selected = selectedVote === nominee.uuid;
        return <article key={nominee.uuid} className={`relative flex h-fit self-start flex-col rounded-xl border ${selected ? "overflow-visible mb-14 border-emerald-600 ring-2 ring-emerald-100" : "overflow-hidden border-slate-200"}`}>{nominee.cover_image ? <img src={nominee.cover_image} alt={nominee.title} className="h-36 w-full object-cover sm:h-48" /> : <div className="h-36 bg-slate-100 sm:h-48" />}<div className="flex flex-1 flex-col p-3 sm:p-4"><div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between"><h3 className="text-base font-semibold sm:text-lg">{nominee.title}</h3>{!nominee.enabled && <span className="text-xs font-medium text-amber-600">{nominee.stepped_down ? "Stepped down" : "Unavailable"}</span>}</div>{nominee.description && <p className="mt-1 text-sm text-slate-500">{nominee.description}</p>}<div className="pt-4">{selected ? <div className="flex flex-col gap-3 text-sm font-semibold text-emerald-700"><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><Lucide icon="CheckCircle" className="h-4 w-4" />Your vote</div><Button variant="outline-secondary" className="hidden lg:inline-flex" onClick={continueAfterVote}>{categoryIndex === categories.length - 1 ? "Finish" : "Continue"}</Button></div><Button variant="primary" className="absolute left-1/2 bottom-[-3.5rem] z-20 w-[calc(100%-1.5rem)] -translate-x-1/2 lg:hidden" onClick={continueAfterVote}>{categoryIndex === categories.length - 1 ? "Finish" : "Continue"}<Lucide icon={categoryIndex === categories.length - 1 ? "ArrowUp" : "ChevronRight"} className="ml-1 h-4 w-4" /></Button></div> : voted ? <div className="text-sm text-slate-500">You have voted in this category</div> : nominee.enabled ? <Popconfirm title={`Vote for ${nominee.title}?`} description="You can only vote once in this category." onConfirm={() => vote(activeCategory, nominee)} okText="Submit vote" cancelText="Cancel"><Button variant="primary" className="w-full justify-center" disabled={!votingOpen || !!votingFor}>{votingFor === nominee.uuid ? "Submitting…" : "Vote"}</Button></Popconfirm> : <div className="text-sm text-slate-500">Voting unavailable</div>}</div></div></article>;
      })}</div>{!activeCategory.nominees?.length && <Empty className="py-8" description="Nominees have not been added yet" />}
      <div className="mt-6 flex justify-between border-t border-slate-100 pt-8 sm:pt-4"><Button disabled={categoryIndex === 0} onClick={() => setCategoryIndex(index => Math.max(0, index - 1))}><Lucide icon="ChevronLeft" className="mr-1 h-4 w-4" />Previous category</Button><Button className="lg:hidden" disabled={categoryIndex === categories.length - 1} onClick={() => setCategoryIndex(index => Math.min(categories.length - 1, index + 1))}>Next category<Lucide icon="ChevronRight" className="ml-1 h-4 w-4" /></Button><Button className="hidden lg:inline-flex" disabled={categoryIndex === categories.length - 1} onClick={() => setCategoryIndex(index => Math.min(categories.length - 1, index + 1))}>Next category<Lucide icon="ChevronRight" className="ml-1 h-4 w-4" /></Button></div>
    </section> : <Empty className="py-12" description="No award categories are available yet" />}</div>
  </div>;
}
