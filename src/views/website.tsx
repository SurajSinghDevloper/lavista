"use client";

/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
import Link from "next/link";
import { ExternalLink, Globe, ImageIcon, Plus, Star, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth";
import { UploadButton, type FileRow } from "@/components/domain";
import { FormGrid, errorsFrom, toFormValues, toPayload, useFormState, type Field } from "@/components/form";
import { Badge, Button, Card, Drawer, Empty, LoadError, Loading, PageHeader, Tabs, cx, useConfirm, useToast } from "@/components/ui";
import { invalidate, useList, useOne } from "@/hooks/use-api";
import { api, fileUrl } from "@/lib/api-client";
import { PORTFOLIO_CATEGORIES, WORK_SCOPES, labelOf } from "@/lib/constants";

const projectFields: Field[] = [
  { name: "title", label: "Project name", required: true, span: 2, placeholder: "e.g. Sharma Residence" },
  { name: "category", label: "Type", type: "select", options: PORTFOLIO_CATEGORIES },
  { name: "location", label: "Location", placeholder: "e.g. Baner, Pune" },
  { name: "propertyType", label: "Property", placeholder: "e.g. 3 BHK apartment" },
  { name: "area", label: "Area", placeholder: "e.g. 1,450 sq.ft" },
  { name: "year", label: "Year completed", type: "number", min: 1990, max: 2100 },
  { name: "scope", label: "What we did", type: "multiselect", options: WORK_SCOPES },
  { name: "summary", label: "One line about it", type: "textarea", rows: 2, help: "Shown under the project name, e.g. “A warm, family home with a modular kitchen and walk-in wardrobe.”" },
  { name: "description", label: "About the project", type: "textarea", rows: 5, help: "The story: what the client wanted, what you designed, materials and finishes." },
  { name: "s1", label: "Client's words (optional)", type: "section" },
  { name: "clientName", label: "Client name", placeholder: "e.g. Mr. & Mrs. Sharma" },
  { name: "testimonial", label: "What the client said", type: "textarea", rows: 3, help: "Shown on the home page and on the project. Add it only with the client's permission." },
  { name: "s2", label: "On the website", type: "section" },
  { name: "published", label: "Show on website", type: "checkbox", placeholder: "Show this project on the website" },
  { name: "featured", label: "Home page", type: "checkbox", placeholder: "Feature it on the home page" },
  { name: "sortOrder", label: "Order", type: "number", help: "Smaller numbers show first. Leave 0 to show newest first." },
];

/* ------------------------------ Project editor ----------------------------- */
function ProjectDrawer({ id, open, onClose }: { id: string | null; open: boolean; onClose: () => void }) {
  const { can } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const isNew = !id;
  const { data: row } = useOne<any>(open && id ? `/website/portfolio/${id}` : null);
  const f = useFormState({});
  const [photos, setPhotos] = useState<FileRow[]>([]);
  const [cover, setCover] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (isNew) {
      f.setValues({ category: "apartment", published: true, featured: false, sortOrder: 0, scope: [] });
      setPhotos([]);
      setCover(null);
    } else if (row) {
      f.setValues(toFormValues(projectFields, row));
      setPhotos(row.images ?? []);
      setCover(row.coverImage?.id ?? row.coverImage ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, row, isNew]);

  const save = async () => {
    setSaving(true);
    try {
      const ids = photos.map((p) => p.id);
      const payload = { ...toPayload(projectFields, f.values), images: ids, coverImage: cover && ids.includes(cover) ? cover : ids[0] ?? null };
      if (isNew) await api.post("/website/portfolio", payload);
      else await api.patch(`/website/portfolio/${id}`, payload);
      toast.success(isNew ? "Project added to the website" : "Project saved – the website shows it straight away");
      invalidate("/website");
      onClose();
    } catch (e) {
      f.setErrors(errorsFrom(e));
      toast.error(e);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!(await confirm({ title: "Remove this project from the website?", message: "Its photos stay in Files.", danger: true, confirmText: "Remove" }))) return;
    try {
      await api.del(`/website/portfolio/${id}`);
      invalidate("/website");
      onClose();
    } catch (e) {
      toast.error(e);
    }
  };

  const coverId = cover && photos.some((p) => p.id === cover) ? cover : photos[0]?.id;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width="max-w-3xl"
      title={isNew ? "Add a project to the website" : row?.title ?? "Project"}
      subtitle={!isNew && row?.slug ? <span>lavistavivere.in/portfolio/{row.slug}</span> : "Show your finished work with good photos"}
      footer={
        <>
          {!isNew && can("website:delete") && (
            <Button variant="ghost" className="mr-auto text-red-600" icon={<Trash2 className="size-4" />} onClick={remove}>
              Remove
            </Button>
          )}
          {!isNew && row?.published && (
            <Button variant="secondary" onClick={() => window.open(`/portfolio/${row.slug}`, "_blank")} icon={<ExternalLink className="size-4" />}>
              View on website
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={saving} onClick={save}>
            {isNew ? "Add project" : "Save"}
          </Button>
        </>
      }
    >
      {!isNew && !row ? (
        <Loading />
      ) : (
        <div className="space-y-7">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500">Photos</h4>
              <UploadButton label="Add photos" accept="image/jpeg,image/png,image/webp" meta={{ category: "portfolio", entityType: "Portfolio", entityId: id ?? undefined }} onUploaded={(rows) => setPhotos((p) => [...p, ...rows.filter((r) => r.mimeType.startsWith("image/"))])} />
            </div>
            {photos.length ? (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {photos.map((p, i) => (
                  <div key={p.id} className={cx("group relative aspect-square overflow-hidden rounded-lg bg-stone-100 ring-2", p.id === coverId ? "ring-brand-500" : "ring-transparent")}>
                    <img src={fileUrl(p.id, false, true)} alt={p.originalName} className="size-full object-cover" loading="lazy" />
                    {p.id === coverId && <span className="absolute left-1.5 top-1.5 rounded bg-brand-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">Cover</span>}
                    <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-black/70 to-transparent p-1.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                      {p.id !== coverId ? (
                        <button type="button" className="flex items-center gap-1 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-ink" onClick={() => setCover(p.id)} title="Use as the main photo">
                          <Star className="size-3" /> Cover
                        </button>
                      ) : (
                        <span />
                      )}
                      <span className="flex gap-1">
                        {i > 0 && (
                          <button type="button" className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] text-ink" title="Move earlier" onClick={() => setPhotos((l) => l.map((x, k) => (k === i - 1 ? l[i] : k === i ? l[i - 1] : x)))}>
                            ←
                          </button>
                        )}
                        <button type="button" className="rounded bg-white/90 p-0.5 text-red-600" title="Remove photo" onClick={() => setPhotos((l) => l.filter((x) => x.id !== p.id))}>
                          <X className="size-3.5" />
                        </button>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-line py-10 text-center">
                <ImageIcon className="size-8 text-stone-300" />
                <p className="mt-2 text-sm font-medium">No photos yet</p>
                <p className="text-xs text-muted">Add bright, wide photos of the finished rooms. The first one is the cover.</p>
              </div>
            )}
            <p className="mt-2 text-xs text-muted">Use photos of the client&apos;s home only with their permission. Avoid photos with people, house numbers or personal items.</p>
          </div>
          <FormGrid fields={projectFields} values={f.values} setValue={f.setValue} errors={f.errors} />
        </div>
      )}
    </Drawer>
  );
}

function ProjectsTab({ onOpen, onAdd }: { onOpen: (id: string) => void; onAdd: () => void }) {
  const { can } = useAuth();
  const { rows, loading, error, mutate } = useList("/website/portfolio", { limit: 200, sort: "sortOrder" });
  if (loading && !rows.length) return <Loading />;
  if (error && !rows.length) return <LoadError error={error} onRetry={() => mutate()} />;
  if (!rows.length)
    return (
      <Card>
        <Empty
          icon={<ImageIcon className="size-5" />}
          title="No projects on the website yet"
          hint="Add your best finished projects with photos – they appear on the Projects page, and featured ones on the home page."
          action={
            can("website:write") ? (
              <Button icon={<Plus className="size-4" />} onClick={onAdd}>
                Add a project
              </Button>
            ) : undefined
          }
        />
      </Card>
    );
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {rows.map((r: any) => {
        const cover = r.coverImage?.id ?? r.images?.[0]?.id;
        return (
          <button key={r.id} type="button" onClick={() => onOpen(r.id)} className="card group overflow-hidden text-left transition hover:border-brand-300 hover:shadow-md">
            <div className="relative aspect-[16/10] bg-stone-100">
              {cover ? <img src={fileUrl(cover, false, true)} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" /> : <div className="flex size-full items-center justify-center text-stone-300"><ImageIcon className="size-8" /></div>}
              <div className="absolute left-2 top-2 flex gap-1">
                {r.published === false ? <Badge color="gray">Hidden</Badge> : <Badge color="green">On website</Badge>}
                {r.featured && <Badge color="amber">Home page</Badge>}
              </div>
            </div>
            <div className="p-4">
              <p className="font-medium">{r.title}</p>
              <p className="mt-0.5 text-xs text-muted">{[labelOf(PORTFOLIO_CATEGORIES, r.category), r.location, `${r.images?.length ?? 0} photo${r.images?.length === 1 ? "" : "s"}`].filter(Boolean).join(" · ")}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------ Contact & links ---------------------------- */
const linkFields: Field[] = [
  { name: "whatsapp", label: "WhatsApp number", type: "tel", placeholder: "+91 98765 43210", help: "Shows a WhatsApp button on every page." },
  { name: "hours", label: "Opening hours", placeholder: "Mon – Sat, 10 am – 7 pm" },
  { name: "instagram", label: "Instagram page", type: "url", placeholder: "https://instagram.com/…" },
  { name: "facebook", label: "Facebook page", type: "url", placeholder: "https://facebook.com/…" },
  { name: "youtube", label: "YouTube channel", type: "url", placeholder: "https://youtube.com/…" },
  { name: "mapUrl", label: "Google Maps link to the studio", type: "url", placeholder: "https://maps.app.goo.gl/…", help: "In Google Maps: Share → Copy link." },
  { name: "areas", label: "Where you work", placeholder: "e.g. Pune, Mumbai & nearby", span: 2 },
  { name: "s1", label: "Numbers on the website (only shown when filled)", type: "section" },
  { name: "yearsExperience", label: "Years of experience", type: "number", min: 0, max: 100 },
  { name: "projectsDone", label: "Projects delivered", type: "number", min: 0 },
];

function LinksTab() {
  const { can } = useAuth();
  const toast = useToast();
  const { data, isLoading, error, mutate } = useOne<any>("/website/settings");
  const f = useFormState({});
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (data) f.setValues(toFormValues(linkFields, data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);
  if (isLoading) return <Loading />;
  if (error && !data) return <LoadError error={error} onRetry={() => mutate()} />;
  const save = async () => {
    setSaving(true);
    try {
      const p = toPayload(linkFields, f.values);
      await api.put("/website/settings", { ...p, yearsExperience: p.yearsExperience ?? null, projectsDone: p.projectsDone ?? null });
      toast.success("Saved – the website shows it straight away");
      mutate();
    } catch (e) {
      f.setErrors(errorsFrom(e));
      toast.error(e);
    } finally {
      setSaving(false);
    }
  };
  return (
    <Card
      title="Contact & links"
      action={
        <span className="text-xs text-muted">
          Phone, email and address come from{" "}
          <Link href="/settings" className="text-brand-700 hover:underline">
            Settings → Company
          </Link>
        </span>
      }
    >
      <FormGrid fields={linkFields} values={f.values} setValue={f.setValue} errors={f.errors} />
      {can("website:write") && (
        <div className="mt-5 flex justify-end">
          <Button loading={saving} onClick={save}>
            Save
          </Button>
        </div>
      )}
    </Card>
  );
}

/* ---------------------------------- Page ---------------------------------- */
export function WebsitePage() {
  const { can } = useAuth();
  const [tab, setTab] = useState<"projects" | "links">("projects");
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  return (
    <div>
      <PageHeader
        title="Website"
        subtitle="What visitors see on your website – finished projects, contact details and links. Enquiries from the contact form arrive in Leads (source: Website)."
        actions={
          <>
            <Button variant="secondary" onClick={() => window.open("/", "_blank")} icon={<Globe className="size-4" />}>
              Open website
            </Button>
            {can("website:write") && (
              <Button icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>
                Add project
              </Button>
            )}
          </>
        }
      />
      <Tabs
        className="mb-4"
        tabs={[
          { value: "projects", label: "Projects" },
          { value: "links", label: "Contact & links" },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "projects" ? <ProjectsTab onOpen={setOpenId} onAdd={() => setCreating(true)} /> : <LinksTab />}
      <ProjectDrawer id={openId} open={!!openId} onClose={() => setOpenId(null)} />
      <ProjectDrawer id={null} open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}
