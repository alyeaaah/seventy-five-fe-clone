import Button from "@/components/Base/Button";
import { FormInput, FormTextarea } from "@/components/Base/Form";
import Lucide from "@/components/Base/Lucide";
import UploadDropzone from "@/components/UploadDropzone";
import { adminApiHooks } from "@/pages/Login/api";
import { PlayersApiHooks } from "@/pages/Admin/Players/api";
import { createAxiosInstance } from "@/utils/axios";
import { useToast } from "@/components/Toast/ToastContext";
import { Dialog } from "@/components/Base/Headless";
import { Select, Spin, Empty, Popconfirm, Switch } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRouteParams } from "typesafe-routes/react-router";
import { paths } from "@/router/paths";

type AwardPlayer = { uuid: string; name: string; nickname?: string; avatar_url?: string | null };
type Nominee = { uuid: string; title: string; description?: string | null; cover_image: string; enabled: boolean; stepped_down?: boolean; voteCount?: number; players?: { player: AwardPlayer }[] };
type AwardSeason = { uuid: string; title: string; cover_image: string; voting_start_at: string; voting_end_at: string; award_date: string; published: boolean; categories?: Category[] };
type Category = { uuid: string; title: string; description: string; season_uuid?: string | null; nominees?: Nominee[] };
type Editor = { kind: "category" | "nominee"; category: Category; nominee?: Nominee } | null;

const api = createAxiosInstance();

export default function Awarding() {
  const navigate = useNavigate();
  const { seasonUuid } = useRouteParams(paths.administrator.awardingDetail);
  const { showNotification } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [seasons, setSeasons] = useState<AwardSeason[]>([]);
  const [loading, setLoading] = useState(true);
  const [editor, setEditor] = useState<Editor>(null);
  const [saving, setSaving] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ title: "", description: "", season_uuid: "" });
  const [seasonForm, setSeasonForm] = useState({ uuid: "", title: "", cover_image: "", voting_start_at: "", voting_end_at: "", award_date: "", published: false });
  const [seasonEditorOpen, setSeasonEditorOpen] = useState(false);
  const [nomineeForm, setNomineeForm] = useState({ title: "", description: "", cover_image: "", enabled: true, player_uuids: [] as string[] });
  const [playerSearch, setPlayerSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const { data: playerResponse, isLoading: playersLoading } = PlayersApiHooks.useGetPlayersList({
    queries: { page: 1, limit: 100, search: playerSearch }, cacheTime: 0,
  });
  const players = useMemo(() => playerResponse?.data || [], [playerResponse]);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const [response, seasonResponse] = await Promise.all([api.get("/awards"), api.get("/award-seasons")]);
      setCategories(response.data?.data || []); setSeasons(seasonResponse.data?.data || []);
    }
    catch (error: any) { showNotification({ duration: 3500, text: error?.message || "Could not load awards", icon: "XCircle", variant: "danger" }); }
    finally { setLoading(false); }
  };
  useEffect(() => { void loadCategories(); }, []);

  const openCategoryEditor = (category?: Category, seasonUuid = "") => {
    setEditor({ kind: "category", category: category || { uuid: "", title: "", description: "" } });
    setCategoryForm({ title: category?.title || "", description: category?.description || "", season_uuid: category?.season_uuid || seasonUuid });
  };
  const openSeasonEditor = (season?: AwardSeason) => {
    const asLocalInput = (value?: string) => value ? new Date(value).toISOString().slice(0, 16) : "";
    setSeasonForm({ uuid: season?.uuid || "", title: season?.title || "", cover_image: season?.cover_image || "", voting_start_at: asLocalInput(season?.voting_start_at), voting_end_at: asLocalInput(season?.voting_end_at), award_date: asLocalInput(season?.award_date), published: season?.published || false });
    setSeasonEditorOpen(true);
  };
  const saveSeason = async () => {
    if (!seasonForm.title.trim() || !seasonForm.cover_image.trim() || !seasonForm.voting_start_at || !seasonForm.voting_end_at || !seasonForm.award_date) return showNotification({ duration: 3000, text: "Complete all season fields", icon: "XCircle", variant: "danger" });
    setSaving(true);
    try {
      const body = { ...seasonForm, voting_start_at: new Date(seasonForm.voting_start_at).toISOString(), voting_end_at: new Date(seasonForm.voting_end_at).toISOString(), award_date: new Date(seasonForm.award_date).toISOString() };
      if (seasonForm.uuid) await api.put(`/award-seasons/${seasonForm.uuid}`, body); else await api.post("/award-seasons", body);
      setSeasonEditorOpen(false); await loadCategories(); showNotification({ duration: 3000, text: "Award season saved", icon: "Check", variant: "success" });
    } catch (error: any) { showNotification({ duration: 3500, text: error?.message || "Could not save season", icon: "XCircle", variant: "danger" }); }
    finally { setSaving(false); }
  };
  const deleteSeason = async (season: AwardSeason) => {
    try { await api.delete(`/award-seasons/${season.uuid}`); await loadCategories(); showNotification({ duration: 2500, text: "Season deleted", icon: "Check", variant: "success" }); }
    catch (error: any) { showNotification({ duration: 3500, text: error?.message || "Could not delete season", icon: "XCircle", variant: "danger" }); }
  };
  const openNomineeEditor = (category: Category, nominee?: Nominee) => {
    setEditor({ kind: "nominee", category, nominee });
    setNomineeForm({
      title: nominee?.title || "",
      enabled: nominee?.enabled ?? true,
      description: nominee?.description || "", cover_image: nominee?.cover_image || "",
      player_uuids: nominee?.players?.map(item => item.player.uuid) || [],
    });
  };
  const saveCategory = async () => {
    if (!categoryForm.title.trim() || !categoryForm.description.trim()) return showNotification({ duration: 3000, text: "Title and description are required", icon: "XCircle", variant: "danger" });
    setSaving(true);
    try {
      if (editor?.category.uuid) await api.put(`/awards/${editor.category.uuid}`, categoryForm);
      else await api.post("/awards", categoryForm);
      setEditor(null); await loadCategories();
      showNotification({ duration: 3000, text: "Award category saved", icon: "Check", variant: "success" });
    } catch (error: any) { showNotification({ duration: 3500, text: error?.message || "Could not save category", icon: "XCircle", variant: "danger" }); }
    finally { setSaving(false); }
  };
  const saveNominee = async () => {
    if (!nomineeForm.title.trim()) return showNotification({ duration: 3000, text: "Nominee title is required", icon: "XCircle", variant: "danger" });
    setSaving(true);
    try {
      const body = { ...nomineeForm, description: nomineeForm.description || null };
      if (editor?.nominee) await api.put(`/awards/${editor.category.uuid}/nominees/${editor.nominee.uuid}`, body);
      else await api.post(`/awards/${editor?.category.uuid}/nominees`, body);
      setEditor(null); await loadCategories();
      showNotification({ duration: 3000, text: "Nominee saved", icon: "Check", variant: "success" });
    } catch (error: any) { showNotification({ duration: 3500, text: error?.message || "Could not save nominee", icon: "XCircle", variant: "danger" }); }
    finally { setSaving(false); }
  };
  const deleteCategory = async (category: Category) => {
    try { await api.delete(`/awards/${category.uuid}`); await loadCategories(); showNotification({ duration: 2500, text: "Award deleted", icon: "Check", variant: "success" }); }
    catch (error: any) { showNotification({ duration: 3500, text: error?.message || "Could not delete award", icon: "XCircle", variant: "danger" }); }
  };
  const resetSeasonVotes = async (season: AwardSeason) => {
    try { await api.delete(`/award-seasons/${season.uuid}/votes`); await loadCategories(); showNotification({ duration: 2500, text: "Season votes reset", icon: "Check", variant: "success" }); }
    catch (error: any) { showNotification({ duration: 3500, text: error?.message || "Could not reset votes", icon: "XCircle", variant: "danger" }); }
  };
  const deleteNominee = async (category: Category, nominee: Nominee) => {
    try { await api.delete(`/awards/${category.uuid}/nominees/${nominee.uuid}`); await loadCategories(); showNotification({ duration: 2500, text: "Nominee deleted", icon: "Check", variant: "success" }); }
    catch (error: any) { showNotification({ duration: 3500, text: error?.message || "Could not delete nominee", icon: "XCircle", variant: "danger" }); }
  };
  const stepDownNominee = async (category: Category, nominee: Nominee) => {
    try { await api.post(`/awards/${category.uuid}/nominees/${nominee.uuid}/step-down`); await loadCategories(); showNotification({ duration: 3000, text: `${nominee.title} stepped down from ${category.title}`, icon: "Check", variant: "success" }); }
    catch (error: any) { showNotification({ duration: 3500, text: error?.message || "Could not step down nominee", icon: "XCircle", variant: "danger" }); }
  };
  const stepUpNominee = async (category: Category, nominee: Nominee) => {
    try { await api.post(`/awards/${category.uuid}/nominees/${nominee.uuid}/step-up`); await loadCategories(); showNotification({ duration: 3000, text: `${nominee.title} stepped up in ${category.title}`, icon: "Check", variant: "success" }); }
    catch (error: any) { showNotification({ duration: 3500, text: error?.message || "Could not step up nominee", icon: "XCircle", variant: "danger" }); }
  };
  const { mutateAsync: uploadImage } = adminApiHooks.useMediaUpload({});
  const onUpload = async (info: any) => {
    const file = info.file?.originFileObj || info.file;
    if (!file) return;
    setUploading(true);
    try { const result = await uploadImage({ image: file }); setNomineeForm(current => ({ ...current, cover_image: result.imageUrl })); }
    catch (error: any) { showNotification({ duration: 3500, text: error?.message || "Image upload failed", icon: "XCircle", variant: "danger" }); }
    finally { setUploading(false); }
  };
  const onSeasonUpload = async (info: any) => {
    const file = info.file?.originFileObj || info.file;
    if (!file) return;
    setUploading(true);
    try { const result = await uploadImage({ image: file }); setSeasonForm(current => ({ ...current, cover_image: result.imageUrl })); }
    catch (error: any) { showNotification({ duration: 3500, text: error?.message || "Image upload failed", icon: "XCircle", variant: "danger" }); }
    finally { setUploading(false); }
  };

  return <>
    <div className="flex flex-wrap items-center justify-between gap-3 mt-8 intro-y">
      <div><h1 className="text-xl font-semibold">{seasonUuid ? "Awarding detail" : "Awarding"}</h1><p className="mt-1 text-slate-500">{seasonUuid ? "Manage categories and nominees for this season." : "Manage award seasons."}</p></div>
      <div className="flex gap-2">{seasonUuid && <Button onClick={() => navigate(paths.administrator.awarding)}><Lucide icon="ArrowLeft" className="w-4 h-4 mr-2" />All seasons</Button>}{seasonUuid && <Button variant="primary" onClick={() => navigate(paths.administrator.awardingSummary({ seasonUuid }).$)}><Lucide icon="BarChart2" className="w-4 h-4 mr-2" />Summary</Button>}{seasonUuid && <Button onClick={() => openCategoryEditor()}><Lucide icon="Plus" className="w-4 h-4 mr-2" />New category</Button>}{!seasonUuid && <Button variant="primary" onClick={() => openSeasonEditor()}><Lucide icon="Plus" className="w-4 h-4 mr-2" />New season</Button>}</div>
    </div>
    {loading ? <div className="flex justify-center py-20"><Spin size="large" /></div> : !seasonUuid ? <div className="mt-6 box overflow-hidden"><table className="w-full text-left"><thead><tr className="border-b border-slate-200 bg-slate-50 text-sm text-slate-500"><th className="p-4">Season</th><th className="p-4">Voting period</th><th className="p-4">Award date</th><th className="p-4">Status</th><th className="p-4"></th></tr></thead><tbody>{seasons.map(season => <tr key={season.uuid} className="border-b border-slate-100"><td className="p-4 font-semibold">{season.title}</td><td className="p-4 text-sm text-slate-500">{new Date(season.voting_start_at).toLocaleString()} – {new Date(season.voting_end_at).toLocaleString()}</td><td className="p-4 text-sm text-slate-500">{new Date(season.award_date).toLocaleDateString()}</td><td className="p-4"><span className={`rounded-full px-2.5 py-1 text-xs ${season.published ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{season.published ? "Published" : "Draft"}</span></td><td className="p-4 text-right"><Button variant="primary" onClick={() => navigate(paths.administrator.awardingDetail({ seasonUuid: season.uuid }).$)}>Open detail</Button></td></tr>)}</tbody></table>{!seasons.length && <Empty className="py-12" description="No award seasons yet" />}</div> : seasons.length === 0 && categories.length === 0 ?
      <div className="mt-6 p-12 box"><Empty description="No awards yet"><Button variant="primary" onClick={() => openCategoryEditor()}>Create your first award</Button></Empty></div> :
      <div className="mt-6 space-y-6">
      {seasons.filter(season => season.uuid === seasonUuid).map(season => <section key={season.uuid} className="overflow-hidden box intro-y">
        <img src={season.cover_image} alt={season.title} className="h-44 w-full object-cover" />
        <div className="p-5"><div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4"><div><div className="flex items-center gap-2"><h2 className="text-lg font-semibold">{season.title}</h2><span className={`rounded-full px-2.5 py-1 text-xs ${season.published ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{season.published ? "Published" : "Draft"}</span></div><p className="mt-1 text-sm text-slate-500">Voting {new Date(season.voting_start_at).toLocaleString()} – {new Date(season.voting_end_at).toLocaleString()} · Award date {new Date(season.award_date).toLocaleDateString()}</p></div><div className="flex gap-2"><Popconfirm title="Reset all votes in this season?" description="Every player will be able to vote again in every category." onConfirm={() => resetSeasonVotes(season)} okText="Reset votes" okButtonProps={{ danger: true }}><Button><Lucide icon="RotateCcw" className="w-4 h-4" /></Button></Popconfirm><Button onClick={() => openSeasonEditor(season)}><Lucide icon="Pencil" className="w-4 h-4" /></Button><Popconfirm title="Delete this season?" description="Categories will become ungrouped; nominees and votes remain." onConfirm={() => deleteSeason(season)} okText="Delete" okButtonProps={{ danger: true }}><Button><Lucide icon="Trash" className="w-4 h-4 text-danger" /></Button></Popconfirm><Button variant="primary" onClick={() => openCategoryEditor(undefined, season.uuid)}><Lucide icon="Plus" className="w-4 h-4 mr-1" />New category</Button></div></div>
          <div className="mt-4 space-y-5">{categories.filter(category => category.season_uuid === season.uuid).map(category => <CategoryCard key={category.uuid} category={category} openCategoryEditor={openCategoryEditor} openNomineeEditor={openNomineeEditor} deleteCategory={deleteCategory} deleteNominee={deleteNominee} stepDownNominee={stepDownNominee} stepUpNominee={stepUpNominee} />)}
          {!categories.some(category => category.season_uuid === season.uuid) && <p className="py-6 text-center text-sm text-slate-400">No categories in this season yet.</p>}</div>
        </div>
      </section>)}
      {categories.filter(category => !category.season_uuid || !seasons.some(season => season.uuid === category.season_uuid)).length > 0 && <section className="p-5 box intro-y"><h2 className="mb-4 text-lg font-semibold">Unseasoned categories</h2><div className="space-y-5">{categories.filter(category => !category.season_uuid || !seasons.some(season => season.uuid === category.season_uuid)).map(category => <CategoryCard key={category.uuid} category={category} openCategoryEditor={openCategoryEditor} openNomineeEditor={openNomineeEditor} deleteCategory={deleteCategory} deleteNominee={deleteNominee} stepDownNominee={stepDownNominee} stepUpNominee={stepUpNominee} />)}</div></section>}
      </div>}

    <Dialog open={seasonEditorOpen} onClose={() => !saving && setSeasonEditorOpen(false)} size="lg"><Dialog.Panel className="p-6"><div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{seasonForm.uuid ? "Edit award season" : "New award season"}</h2><button onClick={() => setSeasonEditorOpen(false)} className="text-slate-400"><Lucide icon="X" className="w-5 h-5" /></button></div><div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="block md:col-span-2"><span className="mb-1 block text-sm font-medium">Season title *</span><FormInput value={seasonForm.title} onChange={e => setSeasonForm({ ...seasonForm, title: e.target.value })} placeholder="e.g. 2026 Awards" /></label>
        <div className="md:col-span-2"><span className="mb-1 block text-sm font-medium">Season cover image *</span><UploadDropzone index={0} uploadType="image" loading={uploading} fileList={seasonForm.cover_image ? [seasonForm.cover_image] : []} onChange={onSeasonUpload} onRemove={() => setSeasonForm({ ...seasonForm, cover_image: "" })} /></div>
        <label className="block"><span className="mb-1 block text-sm font-medium">Voting starts *</span><FormInput type="datetime-local" value={seasonForm.voting_start_at} onChange={e => setSeasonForm({ ...seasonForm, voting_start_at: e.target.value })} /></label>
        <label className="block"><span className="mb-1 block text-sm font-medium">Voting ends *</span><FormInput type="datetime-local" value={seasonForm.voting_end_at} onChange={e => setSeasonForm({ ...seasonForm, voting_end_at: e.target.value })} /></label>
        <label className="block"><span className="mb-1 block text-sm font-medium">Award date *</span><FormInput type="datetime-local" value={seasonForm.award_date} onChange={e => setSeasonForm({ ...seasonForm, award_date: e.target.value })} /></label>
        <div className="flex items-center gap-3"><Switch checked={seasonForm.published} onChange={published => setSeasonForm({ ...seasonForm, published })} /><span className="text-sm font-medium">Published and visible to players</span></div>
      </div><div className="mt-5 flex justify-end gap-2"><Button onClick={() => setSeasonEditorOpen(false)}>Cancel</Button><Button variant="primary" disabled={saving} onClick={saveSeason}>{saving ? "Saving…" : "Save season"}</Button></div></Dialog.Panel></Dialog>

    <Dialog open={!!editor} onClose={() => !saving && setEditor(null)} size="lg">
      <Dialog.Panel className="p-6">
        <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{editor?.kind === "category" ? (editor.category.uuid ? "Edit award category" : "New award category") : (editor?.nominee ? "Edit nominee" : "Add nominee")}</h2><button onClick={() => setEditor(null)} className="text-slate-400"><Lucide icon="X" className="w-5 h-5" /></button></div>
        {editor?.kind === "category" ? <div className="mt-5 space-y-4"><label className="block"><span className="mb-1 block text-sm font-medium">Title *</span><FormInput value={categoryForm.title} onChange={e => setCategoryForm({ ...categoryForm, title: e.target.value })} placeholder="e.g. Player of the Year" /></label><label className="block"><span className="mb-1 block text-sm font-medium">Description *</span><FormTextarea value={categoryForm.description} onChange={e => setCategoryForm({ ...categoryForm, description: e.target.value })} rows={4} placeholder="Describe this award and its criteria" /></label><label className="block"><span className="mb-1 block text-sm font-medium">Award season</span><Select allowClear value={categoryForm.season_uuid || undefined} onChange={season_uuid => setCategoryForm({ ...categoryForm, season_uuid: season_uuid || "" })} placeholder="Leave ungrouped or choose a season" className="w-full" options={seasons.map(season => ({ value: season.uuid, label: season.title }))} /></label><div className="flex justify-end gap-2"><Button onClick={() => setEditor(null)}>Cancel</Button><Button variant="primary" disabled={saving} onClick={saveCategory}>{saving ? "Saving…" : "Save category"}</Button></div></div> : editor?.kind === "nominee" ? <div className="mt-5 space-y-4">
          <label className="block"><span className="mb-1 block text-sm font-medium">Nominee title *</span><FormInput value={nomineeForm.title} onChange={e => setNomineeForm({ ...nomineeForm, title: e.target.value })} placeholder="Enter nominee title" /><p className="mt-1 text-xs text-slate-500">You can use a custom title or a player name.</p></label>
          <label className="block"><span className="mb-1 block text-sm font-medium">Description</span><FormTextarea value={nomineeForm.description} onChange={e => setNomineeForm({ ...nomineeForm, description: e.target.value })} rows={3} placeholder="Optional nominee details" /></label>
          <div><span className="mb-1 block text-sm font-medium">Cover image (optional)</span><UploadDropzone index={0} uploadType="image" loading={uploading} fileList={nomineeForm.cover_image ? [nomineeForm.cover_image] : []} onChange={onUpload} onRemove={() => setNomineeForm({ ...nomineeForm, cover_image: "" })} /></div>
          <div><span className="mb-1 block text-sm font-medium">Players (optional)</span><Select mode="multiple" showSearch filterOption={false} onSearch={setPlayerSearch} loading={playersLoading} value={nomineeForm.player_uuids} onChange={player_uuids => {
            const generatedTitle = player_uuids.map(uuid => players.find((player: any) => player.uuid === uuid)?.name).filter(Boolean).join(" & ");
            setNomineeForm(current => ({ ...current, player_uuids, title: current.title || generatedTitle }));
          }} placeholder="Search and select one or more players" className="w-full" options={players.map((player: any) => ({ value: player.uuid, label: `${player.name}${player.nickname ? ` (${player.nickname})` : ""}` }))} notFoundContent={playersLoading ? <Spin size="small" /> : null} /></div>
          <label className="flex items-center gap-3"><Switch checked={nomineeForm.enabled} disabled={!!editor?.nominee?.stepped_down} onChange={enabled => setNomineeForm({ ...nomineeForm, enabled })} /><span className="text-sm font-medium">{editor?.nominee?.stepped_down ? "Nominee stepped down" : nomineeForm.enabled ? "Nominee can be voted" : "Nominee cannot be voted"}</span></label>
          <div className="flex justify-end gap-2"><Button onClick={() => setEditor(null)}>Cancel</Button><Button variant="primary" disabled={saving || uploading} onClick={saveNominee}>{saving ? "Saving…" : "Save nominee"}</Button></div>
        </div> : null}
      </Dialog.Panel>
    </Dialog>
  </>;
}


type CategoryCardProps = { category: Category; openCategoryEditor: (category: Category) => void; openNomineeEditor: (category: Category, nominee?: Nominee) => void; deleteCategory: (category: Category) => void; deleteNominee: (category: Category, nominee: Nominee) => void; stepDownNominee: (category: Category, nominee: Nominee) => void; stepUpNominee: (category: Category, nominee: Nominee) => void };
function CategoryCard({ category, openCategoryEditor, openNomineeEditor, deleteCategory, deleteNominee, stepDownNominee, stepUpNominee }: CategoryCardProps) {
  return <section className="rounded-lg border border-slate-200 p-4">
    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4"><div><div className="flex items-center gap-2"><Lucide icon="Trophy" className="w-5 h-5 text-amber-500" /><h3 className="text-lg font-semibold">{category.title}</h3></div><p className="mt-1 max-w-3xl text-sm text-slate-500">{category.description}</p></div><div className="flex gap-2"><Button onClick={() => openCategoryEditor(category)}><Lucide icon="Pencil" className="w-4 h-4" /></Button><Popconfirm title="Delete this award category?" description="Its nominees and votes will also be deleted." onConfirm={() => deleteCategory(category)} okText="Delete" okButtonProps={{ danger: true }}><Button><Lucide icon="Trash" className="w-4 h-4 text-danger" /></Button></Popconfirm><Button variant="primary" onClick={() => openNomineeEditor(category)}><Lucide icon="Plus" className="w-4 h-4 mr-1" />Add nominee</Button></div></div>
    {!category.nominees?.length ? <div className="py-8 text-center text-sm text-slate-400">No nominees in this category yet.</div> : <div className="grid grid-cols-1 gap-4 pt-5 sm:grid-cols-2 xl:grid-cols-3">{category.nominees.map(nominee => <article key={nominee.uuid} className={`overflow-hidden rounded-lg border bg-white ${nominee.enabled ? "border-slate-200" : "border-amber-300 opacity-70"}`}>{nominee.cover_image && <img src={nominee.cover_image} alt={nominee.title} className="h-44 w-full bg-slate-100 object-cover" />}<div className="p-4"><div className="flex items-start justify-between gap-2"><h4 className="font-semibold">{nominee.title}</h4><span className="whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{nominee.stepped_down ? "Stepped down" : nominee.enabled ? `${nominee.voteCount || 0} votes` : "Disabled"}</span></div>{nominee.description && <p className="mt-1 text-sm text-slate-500">{nominee.description}</p>}<div className="mt-3 flex flex-wrap gap-1.5">{nominee.players?.map(({ player }) => <span key={player.uuid} className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-600">{player.name}</span>)}</div><div className="mt-4 flex justify-end gap-2">{nominee.stepped_down ? <Popconfirm title={`Step up ${nominee.title}?`} description="This nominee will be eligible to receive votes and win this category again." onConfirm={() => stepUpNominee(category, nominee)} okText="Step up"><Button aria-label={`Step up ${nominee.title}`}><Lucide icon="LogIn" className="w-4 h-4 text-success" /></Button></Popconfirm> : <Popconfirm title={`Step down ${nominee.title}?`} description="This nominee will remain visible but cannot receive votes or win this category." onConfirm={() => stepDownNominee(category, nominee)} okText="Step down" okButtonProps={{ danger: true }}><Button aria-label={`Step down ${nominee.title}`}><Lucide icon="LogOut" className="w-4 h-4 text-danger" /></Button></Popconfirm>}<Button onClick={() => openNomineeEditor(category, nominee)}><Lucide icon="Pencil" className="w-4 h-4" /></Button><Popconfirm title="Delete this nominee?" onConfirm={() => deleteNominee(category, nominee)} okText="Delete" okButtonProps={{ danger: true }}><Button><Lucide icon="Trash" className="w-4 h-4 text-danger" /></Button></Popconfirm></div></div></article>)}</div>}
  </section>;
}
