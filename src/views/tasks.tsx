"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { AlertTriangle, Building2, CalendarDays, Check, Flag, ListChecks, MessageSquare, Paperclip, Pencil, Plus, Send, Sun, Trash2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth";
import { FilterBar, Pagination, SearchBox } from "@/components/data-table";
import { Attachments, ProjectLink, REF } from "@/components/domain";
import { EntitySelect, errorsFrom, toFormValues, toPayload, useFormState, type Field } from "@/components/form";
import { Avatar, Button, Card, Drawer, Empty, LoadError, Loading, PageHeader, Segmented, StatusBadge, cx, useConfirm, useToast } from "@/components/ui";
import { invalidate, useList, useOne } from "@/hooks/use-api";
import { api, qs } from "@/lib/api-client";
import { ROLES, TASK_PRIORITY, TASK_STATUS, labelOf } from "@/lib/constants";
import { date, relative, toInputDate } from "@/lib/format";
import { withCurrent } from "@/lib/options";

/** What a task holds – used to turn a task into form values and back. */
const taskFields: Field[] = [
  { name: "title", label: "Task", required: true },
  { name: "description", label: "Details", type: "textarea" },
  { name: "project", label: "Site", type: "ref", ref: REF.activeProject },
  { name: "assignedTo", label: "Who will do it", type: "ref", ref: REF.user },
  { name: "startDate", label: "Start", type: "date" },
  { name: "dueDate", label: "Due", type: "date" },
  { name: "priority", label: "How urgent", type: "select", options: TASK_PRIORITY },
  { name: "status", label: "Status", type: "select", options: TASK_STATUS },
];

/* ------------------------------ Dates & looks ----------------------------- */
const DAY = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysFromToday = (v: string | Date) => Math.round((startOfDay(new Date(v)).getTime() - startOfDay(new Date()).getTime()) / DAY);
const inDays = (n: number) => toInputDate(new Date(Date.now() + n * DAY));
const weekdayFmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" });
const isClosed = (t: any) => t.status === "done" || t.status === "cancelled";
const OPEN_STATUSES = "todo,in_progress,review,blocked";

type Bucket = "overdue" | "earlier" | "today" | "tomorrow" | "week" | "later" | "none";
const BUCKETS: Record<Bucket, { label: string; dot: string }> = {
  overdue: { label: "Overdue", dot: "bg-red-500" },
  earlier: { label: "Earlier", dot: "bg-stone-300" },
  today: { label: "Today", dot: "bg-amber-500" },
  tomorrow: { label: "Tomorrow", dot: "bg-sky-500" },
  week: { label: "This week", dot: "bg-indigo-400" },
  later: { label: "Later", dot: "bg-stone-400" },
  none: { label: "No due date", dot: "bg-stone-200" },
};

/** Where a task sits in time and how to say it: "Today", "2 days late", "Fri, 2 Jan". */
function dueInfo(t: any): { bucket: Bucket; text: string; tone: string } {
  if (!t.dueDate) return { bucket: "none", text: "No date", tone: "text-stone-400" };
  const d = daysFromToday(t.dueDate);
  const closed = isClosed(t);
  if (d < 0) return closed ? { bucket: "earlier", text: date(t.dueDate), tone: "text-stone-400" } : { bucket: "overdue", text: d === -1 ? "1 day late" : `${-d} days late`, tone: "font-semibold text-red-600" };
  if (d === 0) return { bucket: "today", text: "Today", tone: closed ? "text-stone-400" : "font-semibold text-amber-700" };
  if (d === 1) return { bucket: "tomorrow", text: "Tomorrow", tone: closed ? "text-stone-400" : "font-medium text-sky-700" };
  if (d < 7) return { bucket: "week", text: weekdayFmt.format(new Date(t.dueDate)), tone: "text-stone-600" };
  return { bucket: "later", text: date(t.dueDate), tone: "text-stone-500" };
}

const PRIORITY_STYLE: Record<string, { on: string; dot: string }> = {
  low: { on: "border-stone-300 bg-stone-100 text-stone-700", dot: "bg-stone-400" },
  medium: { on: "border-blue-300 bg-blue-50 text-blue-800", dot: "bg-blue-500" },
  high: { on: "border-amber-300 bg-amber-50 text-amber-800", dot: "bg-amber-500" },
  urgent: { on: "border-red-300 bg-red-50 text-red-700", dot: "bg-red-500" },
};
const priorityStyle = (v?: string) => PRIORITY_STYLE[v ?? ""] ?? PRIORITY_STYLE.low;
const STATUS_DOT: Record<string, string> = { todo: "bg-stone-400", in_progress: "bg-blue-500", review: "bg-violet-500", blocked: "bg-red-500", done: "bg-emerald-500", cancelled: "bg-stone-300" };

function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-500">
      {children}
    </label>
  );
}
const FieldError = ({ msg }: { msg?: string }) => (msg ? <p className="mt-1 text-xs text-red-600">{msg}</p> : null);

function Chip({ active, onClick, children, className }: { active?: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium transition",
        active ? "border-ink bg-ink text-white shadow-sm" : "border-line bg-white text-stone-600 hover:border-stone-300 hover:text-ink",
        className
      )}
    >
      {children}
    </button>
  );
}

/* ---------------------------------- Form --------------------------------- */
function TaskForm({ v, set, errors }: { v: Record<string, any>; set: (k: string, val: any) => void; errors: Record<string, string> }) {
  const [addStart, setAddStart] = useState(false);
  const showStart = addStart || !!v.startDate;
  const due = toInputDate(v.dueDate);
  const quick = [
    { label: "Today", value: inDays(0) },
    { label: "Tomorrow", value: inDays(1) },
    { label: "In 3 days", value: inDays(3) },
    { label: "Next week", value: inDays(7) },
  ];
  return (
    <div className="space-y-6">
      <div>
        <input
          id="t-title"
          className="w-full border-0 border-b-2 border-line bg-transparent px-0 pb-2 font-display text-2xl font-semibold text-ink outline-none transition placeholder:text-stone-300 focus:border-brand-500"
          placeholder="What needs to be done?"
          value={v.title ?? ""}
          maxLength={300}
          autoFocus={!v.id}
          onChange={(e) => set("title", e.target.value)}
        />
        <FieldError msg={errors.title} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Who will do it</Label>
          <EntitySelect value={v.assignedTo ?? null} onChange={(id) => set("assignedTo", id)} config={REF.user} placeholder="Choose a person" />
          <FieldError msg={errors.assignedTo} />
        </div>
        <div>
          <Label>Site</Label>
          <EntitySelect value={v.project ?? null} onChange={(id) => set("project", id)} config={REF.activeProject} placeholder="No site (office work)" />
          <FieldError msg={errors.project} />
        </div>
      </div>

      <div>
        <Label htmlFor="t-due">Finish by</Label>
        <div className="flex flex-wrap items-center gap-2">
          {quick.map((q) => (
            <Chip key={q.label} active={due === q.value} onClick={() => set("dueDate", q.value)}>
              {q.label}
            </Chip>
          ))}
          <input id="t-due" type="date" className="input h-9 w-auto py-1" value={due} onChange={(e) => set("dueDate", e.target.value)} aria-label="Due date" />
          {due && (
            <button type="button" className="text-xs text-muted hover:text-ink hover:underline" onClick={() => set("dueDate", "")}>
              No date
            </button>
          )}
        </div>
        <FieldError msg={errors.dueDate} />
        {showStart ? (
          <div className="mt-3 flex items-center gap-2">
            <span className="text-xs text-muted">Start on</span>
            <input type="date" className="input h-9 w-auto py-1" value={toInputDate(v.startDate)} max={due || undefined} onChange={(e) => set("startDate", e.target.value)} aria-label="Start date" />
            <button type="button" className="text-xs text-muted hover:text-ink hover:underline" onClick={() => (set("startDate", ""), setAddStart(false))}>
              Remove
            </button>
          </div>
        ) : (
          <button type="button" className="mt-2 text-xs font-medium text-brand-700 hover:underline" onClick={() => setAddStart(true)}>
            + Add a start date
          </button>
        )}
      </div>

      <div>
        <Label>How urgent</Label>
        <div className="flex flex-wrap gap-2">
          {withCurrent(TASK_PRIORITY, v.priority).map((p) => {
            const st = priorityStyle(p.value);
            const on = v.priority === p.value;
            return (
              <button
                type="button"
                key={p.value}
                onClick={() => set("priority", p.value)}
                className={cx("inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition", on ? cx(st.on, "shadow-sm") : "border-line bg-white text-stone-600 hover:border-stone-300")}
              >
                <span className={cx("size-2 rounded-full", st.dot)} />
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <Label htmlFor="t-desc">Details (optional)</Label>
        <textarea id="t-desc" className="input min-h-20" rows={3} placeholder="Measurements, material, who to call…" value={v.description ?? ""} onChange={(e) => set("description", e.target.value)} />
        <FieldError msg={errors.description} />
      </div>
    </div>
  );
}

/* --------------------------------- Drawer -------------------------------- */
export function TaskDrawer({ id, open, onClose, defaults, onSaved }: { id?: string | null; open: boolean; onClose: () => void; defaults?: Record<string, any>; onSaved?: () => void }) {
  const { user, can } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const { data: task, mutate } = useOne<any>(open && id ? `/tasks/${id}` : null);
  const f = useFormState({});
  const [checklist, setChecklist] = useState<any[]>([]);
  const [files, setFiles] = useState<any[]>([]);
  const [newItem, setNewItem] = useState("");
  const [editingItem, setEditingItem] = useState<number | null>(null); // index of the checklist line being renamed
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [editComment, setEditComment] = useState<{ id: string; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const isNew = !id;
  const manager = isNew || can("tasks:all") || task?.assignedBy?.id === user?.id;

  useEffect(() => {
    if (!open) return;
    if (isNew) {
      f.setValues({ priority: "medium", status: "todo", dueDate: toInputDate(new Date()), ...defaults });
      setChecklist([]);
      setFiles([]);
    } else if (task) {
      f.setValues(toFormValues(taskFields, task));
      setChecklist(task.checklist ?? []);
      setFiles(task.files ?? []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task, isNew]);

  const save = async (extra: Record<string, any> = {}) => {
    setSaving(true);
    try {
      const base = manager ? toPayload(taskFields, f.values) : { status: f.values.status };
      const payload = { ...base, checklist: checklist.map((c) => ({ _id: c.id ?? c._id, text: c.text, done: !!c.done })), files: files.map((x: any) => x.id ?? x), ...extra };
      if (isNew) await api.post("/tasks", payload);
      else await api.patch(`/tasks/${id}`, payload);
      toast.success(isNew ? "Task created" : extra.status === "done" ? "Task done ✓" : "Task updated");
      invalidate("/tasks", "/dashboard");
      onSaved?.();
      if (isNew) onClose();
      else mutate();
    } catch (e) {
      f.setErrors(errorsFrom(e));
      toast.error(e);
    } finally {
      setSaving(false);
    }
  };

  const quickStatus = async (status: string) => {
    f.setValue("status", status);
    await save({ status });
  };

  const addItem = () => {
    if (!newItem.trim()) return;
    setChecklist((l) => [...l, { text: newItem.trim(), done: false }]);
    setNewItem("");
  };

  const addComment = async () => {
    if (!comment.trim() || sending) return; // Enter + click must not post the same comment twice
    setSending(true);
    try {
      await api.post(`/tasks/${id}/comments`, { text: comment });
      setComment("");
      mutate();
    } catch (e) {
      toast.error(e);
    } finally {
      setSending(false);
    }
  };

  const commentId = (c: any) => c.id ?? c._id;
  const saveComment = async () => {
    if (!editComment) return;
    if (!editComment.text.trim()) return toast.error("The comment can't be empty");
    try {
      await api.patch(`/tasks/${id}/comments/${editComment.id}`, { text: editComment.text.trim() });
      setEditComment(null);
      mutate();
    } catch (e) {
      toast.error(e);
    }
  };
  const deleteComment = async (c: any) => {
    if (!(await confirm({ title: "Delete this comment?", message: c.text, danger: true, confirmText: "Delete" }))) return;
    try {
      await api.del(`/tasks/${id}/comments/${commentId(c)}`);
      mutate();
    } catch (e) {
      toast.error(e);
    }
  };

  const del = async () => {
    if (!(await confirm({ title: "Delete task?", danger: true, confirmText: "Delete" }))) return;
    try {
      await api.del(`/tasks/${id}`);
      invalidate("/tasks");
      onSaved?.();
      onClose();
    } catch (e) {
      toast.error(e);
    }
  };

  const doneCount = checklist.filter((c) => c.done).length;
  const status = f.values.status;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width="max-w-2xl"
      title={isNew ? "New task" : task?.taskNo ? `Task ${task.taskNo}` : "Task"}
      subtitle={!isNew && task && <span>Given by {task.assignedBy?.name ?? "—"} · {relative(task.createdAt)}</span>}
      footer={
        <>
          {!isNew && manager && (
            <Button variant="ghost" className="mr-auto text-red-600" icon={<Trash2 className="size-4" />} onClick={del}>
              Delete
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          {isNew ? (
            <Button loading={saving} icon={<Plus className="size-4" />} onClick={() => save()}>
              Create task
            </Button>
          ) : (
            <>
              <Button variant={status === "done" ? "primary" : "secondary"} loading={saving} onClick={() => save()}>
                Save
              </Button>
              {status !== "done" && (
                <Button variant="success" disabled={saving} icon={<Check className="size-4" />} onClick={() => quickStatus("done")}>
                  Mark done
                </Button>
              )}
            </>
          )}
        </>
      }
    >
      {!isNew && !task ? (
        <Loading />
      ) : (
        <div className="space-y-7">
          {!isNew && (
            <div>
              <Label>Status</Label>
              <div className="flex flex-wrap gap-1.5">
                {TASK_STATUS.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => quickStatus(s.value)}
                    className={cx(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                      status === s.value ? "border-ink bg-ink text-white" : "border-line bg-white text-stone-600 hover:border-stone-300"
                    )}
                  >
                    <span className={cx("size-2 rounded-full", STATUS_DOT[s.value] ?? "bg-stone-400")} />
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {manager ? (
            <TaskForm key={task?.id ?? "new"} v={f.values} set={f.setValue} errors={f.errors} />
          ) : (
            <div className="space-y-3">
              <h3 className="font-display text-2xl font-semibold">{task?.title}</h3>
              {task?.description && <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700">{task.description}</p>}
              <div className="grid gap-3 rounded-xl bg-stone-50 p-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs text-muted">Finish by</p>
                  <p className={cx("font-medium", task && dueInfo(task).tone)}>{task?.dueDate ? `${dueInfo(task).text}${dueInfo(task).bucket === "week" || dueInfo(task).bucket === "later" ? "" : ` · ${date(task.dueDate)}`}` : "No date"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Site</p>
                  <p className="font-medium">{task?.project ? <ProjectLink project={task.project} /> : "Office work"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">How urgent</p>
                  <StatusBadge options={TASK_PRIORITY} value={task?.priority} />
                </div>
              </div>
            </div>
          )}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <Label>Checklist</Label>
              {checklist.length > 0 && <span className="text-xs text-muted">{doneCount} of {checklist.length} done</span>}
            </div>
            {checklist.length > 0 && (
              <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-stone-100">
                <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(doneCount / checklist.length) * 100}%` }} />
              </div>
            )}
            <ul className="space-y-1">
              {checklist.map((c, i) => (
                <li key={c._id ?? c.id ?? i} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-stone-50">
                  <input type="checkbox" className="size-[18px] accent-emerald-600" checked={!!c.done} onChange={(e) => setChecklist((l) => l.map((x, k) => (k === i ? { ...x, done: e.target.checked } : x)))} />
                  {manager && editingItem === i ? (
                    <input
                      className="input flex-1 py-1 text-sm"
                      autoFocus
                      value={c.text}
                      onChange={(e) => setChecklist((l) => l.map((x, k) => (k === i ? { ...x, text: e.target.value } : x)))}
                      onBlur={() => (setEditingItem(null), !c.text.trim() && setChecklist((l) => l.filter((_, k) => k !== i)))}
                      onKeyDown={(e) => (e.key === "Enter" || e.key === "Escape") && (e.preventDefault(), (e.target as HTMLInputElement).blur())}
                    />
                  ) : (
                    <span className={cx("flex-1 text-sm", c.done && "text-stone-400 line-through")}>{c.text}</span>
                  )}
                  {c.doneBy?.name && <span className="text-[10px] text-muted">{c.doneBy.name}</span>}
                  {manager && editingItem !== i && (
                    <button className="text-stone-300 hover:text-ink" title="Edit text" onClick={() => setEditingItem(i)}>
                      <Pencil className="size-3.5" />
                    </button>
                  )}
                  {manager && (
                    <button className="text-stone-300 hover:text-red-600" title="Remove" onClick={() => (setEditingItem(null), setChecklist((l) => l.filter((_, k) => k !== i)))}>
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {manager && (
              <div className="mt-2 flex gap-2">
                <input className="input" placeholder="Add a step, e.g. “Check the level”" value={newItem} onChange={(e) => setNewItem(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addItem()} />
                <Button variant="secondary" onClick={addItem}>
                  Add
                </Button>
              </div>
            )}
            {!manager && !checklist.length && <p className="text-sm text-muted">No checklist for this task.</p>}
          </div>

          <div>
            <Label>Photos / proof of work</Label>
            <Attachments files={files} onChange={(ids) => setFiles((prev) => ids.map((x) => prev.find((p: any) => (p.id ?? p) === x) ?? x))} meta={{ category: "progress", project: f.values.project?.id ?? f.values.project, entityType: "Task", entityId: id ?? undefined }} />
          </div>

          {!isNew && (
            <div>
              <h4 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
                <MessageSquare className="size-4" /> Updates & comments
              </h4>
              <ul className="space-y-3">
                {(task?.comments ?? []).map((c: any) => {
                  const mine = !!user && c.by?.id === user.id;
                  const editingThis = editComment?.id === commentId(c);
                  return (
                    <li key={commentId(c)} className="group flex gap-2">
                      <Avatar name={c.by?.name} size="sm" />
                      <div className="flex-1 rounded-xl bg-stone-50 px-3 py-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs">
                            <span className="font-semibold">{c.by?.name}</span> <span className="text-muted">{relative(c.at)}</span>
                          </p>
                          {!editingThis && (mine || can("tasks:all")) && (
                            <span className="flex gap-1.5 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
                              {mine && (
                                <button className="text-stone-400 hover:text-ink" title="Edit comment" onClick={() => setEditComment({ id: commentId(c), text: c.text ?? "" })}>
                                  <Pencil className="size-3.5" />
                                </button>
                              )}
                              <button className="text-stone-400 hover:text-red-600" title="Delete comment" onClick={() => deleteComment(c)}>
                                <Trash2 className="size-3.5" />
                              </button>
                            </span>
                          )}
                        </div>
                        {editingThis ? (
                          <div className="mt-1 space-y-1.5">
                            <textarea className="input text-sm" rows={2} autoFocus value={editComment?.text ?? ""} onChange={(e) => setEditComment((x) => x && { ...x, text: e.target.value })} />
                            <div className="flex justify-end gap-1">
                              <Button size="xs" variant="secondary" onClick={() => setEditComment(null)}>
                                Cancel
                              </Button>
                              <Button size="xs" onClick={saveComment}>
                                Save
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <p className="whitespace-pre-line text-sm">{c.text}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              {!task?.comments?.length && <p className="mb-2 text-sm text-muted">No updates yet. Write how the work is going.</p>}
              <div className="mt-3 flex gap-2">
                <input className="input" placeholder="Write an update…" value={comment} onChange={(e) => setComment(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addComment()} />
                <Button icon={<Send className="size-4" />} loading={sending} onClick={addComment}>
                  Send
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}

/* ---------------------------------- List --------------------------------- */
function TaskRow({ t, onOpen, onToggle, hideSite }: { t: any; onOpen: (id: string) => void; onToggle: (t: any) => void; hideSite?: boolean }) {
  const due = dueInfo(t);
  const closed = isClosed(t);
  const done = t.checklist?.filter((c: any) => c.done).length ?? 0;
  const urgent = !closed && (t.priority === "high" || t.priority === "urgent");
  return (
    <li>
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(t.id)}
        onKeyDown={(e) => e.key === "Enter" && onOpen(t.id)}
        className="group flex cursor-pointer items-start gap-3 px-4 py-3.5 transition hover:bg-brand-50/50 sm:gap-4 sm:px-5"
      >
        <button
          type="button"
          aria-label={t.status === "done" ? "Mark as not done" : "Mark as done"}
          title={t.status === "done" ? "Done – click to re-open" : "Mark as done"}
          onClick={(e) => (e.stopPropagation(), onToggle(t))}
          className={cx(
            "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition",
            t.status === "done" ? "border-emerald-500 bg-emerald-500 text-white" : "border-stone-300 bg-white text-transparent hover:border-emerald-500 hover:text-emerald-500"
          )}
        >
          <Check className="size-3.5" strokeWidth={3} />
        </button>
        <div className="min-w-0 flex-1">
          <p className={cx("text-[15px] font-medium leading-snug text-ink", closed && "text-stone-400 line-through")}>{t.title}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-muted">
            {!hideSite && t.project && (
              <span className="inline-flex min-w-0 items-center gap-1">
                <Building2 className="size-3.5 shrink-0" />
                <span className="truncate">{t.project.name}</span>
              </span>
            )}
            {t.assignedTo && (
              <span className="inline-flex items-center gap-1.5">
                <span className="flex size-[18px] items-center justify-center rounded-full bg-brand-100 text-[9px] font-semibold text-brand-800">{(t.assignedTo.name ?? "?").charAt(0).toUpperCase()}</span>
                {t.assignedTo.name}
              </span>
            )}
            {t.checklist?.length ? (
              <span className={cx("inline-flex items-center gap-1", done === t.checklist.length && "text-emerald-700")}>
                <ListChecks className="size-3.5" />
                {done}/{t.checklist.length}
              </span>
            ) : null}
            {t.files?.length ? (
              <span className="inline-flex items-center gap-1">
                <Paperclip className="size-3.5" />
                {t.files.length}
              </span>
            ) : null}
            {!["todo", "done"].includes(t.status) && <StatusBadge options={TASK_STATUS} value={t.status} />}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5 text-right">
          <span className={cx("inline-flex items-center gap-1 text-xs", due.tone)}>
            {due.bucket === "overdue" && <AlertTriangle className="size-3.5" />}
            {due.text}
          </span>
          {urgent && (
            <span className={cx("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium", priorityStyle(t.priority).on)}>
              <Flag className="size-3" />
              {labelOf(TASK_PRIORITY, t.priority)}
            </span>
          )}
        </div>
      </div>
    </li>
  );
}

/** Tasks in date order, under "Overdue / Today / Tomorrow / This week / Later / No due date". */
function TaskList({ rows, onOpen, onToggle, hideSite }: { rows: any[]; onOpen: (id: string) => void; onToggle: (t: any) => void; hideSite?: boolean }) {
  const groups = new Map<Bucket, any[]>();
  for (const t of rows) {
    const b = dueInfo(t).bucket;
    groups.set(b, [...(groups.get(b) ?? []), t]);
  }
  return (
    <div>
      {[...groups].map(([b, items]) => (
        <section key={b}>
          <h3 className="flex items-center gap-2 border-y border-line bg-stone-50/80 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500 sm:px-5">
            <span className={cx("size-2 rounded-full", BUCKETS[b].dot)} />
            {BUCKETS[b].label}
            <span className="font-normal text-stone-400">{items.length}</span>
          </h3>
          <ul className="divide-y divide-line">
            {items.map((t) => (
              <TaskRow key={t.id} t={t} onOpen={onOpen} onToggle={onToggle} hideSite={hideSite} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

const DUE_CHIPS: { value: string; label: string; count?: string }[] = [
  { value: "", label: "All dates", count: "all" },
  { value: "overdue", label: "Overdue", count: "overdue" },
  { value: "today", label: "Today", count: "today" },
  { value: "tomorrow", label: "Tomorrow", count: "tomorrow" },
  { value: "week", label: "Next 7 days", count: "week" },
  { value: "later", label: "Later", count: "later" },
  { value: "none", label: "No date", count: "none" },
  { value: "range", label: "Pick dates…" },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

/** "My tasks" header: how the day looks, in three big numbers you can tap. */
function MyDay({ name, summary, due, onPick }: { name?: string; summary?: Record<string, number>; due: string; onPick: (v: string) => void }) {
  const tiles = [
    { value: "overdue", label: "Overdue", n: summary?.overdue, tone: "text-red-600", ring: "ring-red-200" },
    { value: "today", label: "Due today", n: summary?.today, tone: "text-amber-700", ring: "ring-amber-200" },
    { value: "week", label: "Next 7 days", n: summary?.week, tone: "text-ink", ring: "ring-stone-300" },
  ];
  const today = summary?.today ?? 0;
  const late = summary?.overdue ?? 0;
  return (
    <div className="mb-4 overflow-hidden rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-amber-50/60 p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-brand-700">
            <Sun className="size-3.5" /> {greeting()}
            {name ? `, ${name.split(" ")[0]}` : ""}
          </p>
          <p className="mt-1 font-display text-2xl font-semibold leading-tight text-ink sm:text-[28px]">
            {!summary ? "Your day at a glance" : late ? `${late} task${late === 1 ? " is" : "s are"} late${today ? ` and ${today} due today` : ""}` : today ? `${today} task${today === 1 ? "" : "s"} due today` : "Nothing due today – well done!"}
          </p>
        </div>
        <div className="grid w-full grid-cols-3 gap-2 sm:w-auto">
          {tiles.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => onPick(due === t.value ? "" : t.value)}
              className={cx("rounded-xl bg-white/80 px-4 py-2.5 text-left shadow-xs ring-1 transition hover:bg-white sm:min-w-28", due === t.value ? cx("ring-2", t.ring) : "ring-line")}
            >
              <p className={cx("text-2xl font-semibold tabular-nums", (t.n ?? 0) > 0 ? t.tone : "text-stone-300")}>{t.n ?? "–"}</p>
              <p className="text-[11px] font-medium text-muted">{t.label}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- Board -------------------------------- */
function Board({ params, onOpen }: { params: any; onOpen: (id: string) => void }) {
  const toast = useToast();
  // open tasks and finished ones are loaded separately, so a pile of done tasks can never push open ones off the board
  const open = useList("/tasks", { ...params, limit: 200, status: OPEN_STATUSES, sort: "dueDate" });
  const done = useList("/tasks", { ...params, limit: 30, status: "done", sort: "-updatedAt" }); // most recently finished
  const rows = [...open.rows, ...done.rows];
  const mutate = () => (open.mutate(), done.mutate());
  const [drag, setDrag] = useState<string | null>(null);
  const cols = TASK_STATUS.filter((s) => s.value !== "cancelled");
  const move = async (id: string, status: string) => {
    try {
      await api.patch(`/tasks/${id}`, { status });
      mutate();
      invalidate("/dashboard");
    } catch (e) {
      toast.error(e);
    }
  };
  return (
    <div className="flex gap-3 overflow-x-auto pb-3">
      {cols.map((c) => {
        const items = rows.filter((r) => r.status === c.value);
        return (
          <div key={c.value} className="flex w-72 shrink-0 flex-col rounded-2xl bg-stone-100/80 p-2" onDragOver={(e) => e.preventDefault()} onDrop={() => drag && move(drag, c.value)}>
            <div className="mb-2 flex items-center justify-between px-1.5 pt-1">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <span className={cx("size-2.5 rounded-full", STATUS_DOT[c.value])} />
                {c.label}
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 text-xs text-muted" title={c.value === "done" ? "Most recently finished tasks" : undefined}>
                {c.value === "done" && done.meta && done.meta.total > items.length ? `latest ${items.length} of ${done.meta.total}` : items.length}
              </span>
            </div>
            <div className="flex min-h-24 flex-col gap-2">
              {items.map((t) => {
                const due = dueInfo(t);
                return (
                  <button
                    key={t.id}
                    draggable
                    onDragStart={() => setDrag(t.id)}
                    onDragEnd={() => setDrag(null)}
                    onClick={() => onOpen(t.id)}
                    className="rounded-xl border border-line bg-white p-3 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className={cx("text-sm font-medium leading-snug", isClosed(t) && "text-stone-400 line-through")}>{t.title}</p>
                      <span className={cx("mt-1 size-2 shrink-0 rounded-full", priorityStyle(t.priority).dot)} title={labelOf(TASK_PRIORITY, t.priority)} />
                    </div>
                    {t.project && <p className="mt-1 truncate text-xs text-muted">{t.project.name}</p>}
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs">
                        <Avatar name={t.assignedTo?.name} size="sm" />
                        {t.assignedTo?.name?.split(" ")[0]}
                      </span>
                      <span className={cx("text-xs", due.tone)}>{due.text}</span>
                    </div>
                  </button>
                );
              })}
              {!items.length && <p className="px-2 py-6 text-center text-xs text-stone-400">Drag a task here</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Workload({ onPick }: { onPick: (userId: string) => void }) {
  const { data, isLoading, error, mutate } = useOne<any[]>("/tasks/workload");
  if (isLoading) return <Loading />;
  if (error && !data) return <LoadError error={error} onRetry={() => mutate()} />;
  if (!data?.length) return <Empty title="No assigned tasks" />;
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {data.map((w) => (
        <button key={w.user.id} onClick={() => onPick(w.user.id)} className="card p-4 text-left transition hover:border-brand-300 hover:shadow-md">
          <div className="flex items-center gap-3">
            <Avatar name={w.user.name} />
            <div>
              <p className="font-medium">{w.user.name}</p>
              <p className="text-xs text-muted">{labelOf(ROLES, w.user.role)}</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-4 gap-2 text-center">
            <div>
              <p className="text-lg font-semibold">{w.open}</p>
              <p className="text-[10px] text-muted">Open</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-amber-700">{w.dueToday}</p>
              <p className="text-[10px] text-muted">Due today</p>
            </div>
            <div>
              <p className={cx("text-lg font-semibold", w.overdue && "text-red-600")}>{w.overdue}</p>
              <p className="text-[10px] text-muted">Overdue</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-emerald-700">{w.doneToday}</p>
              <p className="text-[10px] text-muted">Done today</p>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

/** "Daily allotment" – give many tasks to the team in one go. */
function Allotment({ onDone, project }: { onDone: () => void; project?: string }) {
  const toast = useToast();
  const blank = () => ({ title: "", assignedTo: null, project: project ?? null, dueDate: toInputDate(new Date()), priority: "medium" });
  const [rows, setRows] = useState<any[]>([blank(), blank(), blank()]);
  const [saving, setSaving] = useState(false);
  const set = (i: number, p: any) => setRows((r) => r.map((x, k) => (k === i ? { ...x, ...p } : x)));
  const submit = async () => {
    const tasks = rows.filter((r) => r.title.trim()).map((r) => ({ ...r, dueDate: r.dueDate || null }));
    if (!tasks.length) return toast.error("Enter at least one task");
    setSaving(true);
    try {
      const r: any = await api.post("/tasks/bulk", { tasks });
      toast.success(`${r.created} task(s) given out`);
      setRows([blank(), blank(), blank()]);
      invalidate("/tasks");
      onDone();
    } catch (e) {
      toast.error(e);
    } finally {
      setSaving(false);
    }
  };
  return (
    <Card title="Daily task allotment" action={<span className="text-xs text-muted">Give many tasks to the team at once</span>}>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-line p-2 md:grid-cols-12">
            <input className="input md:col-span-4" placeholder={`Task ${i + 1}`} value={r.title} onChange={(e) => set(i, { title: e.target.value })} />
            <EntitySelect className="md:col-span-2" value={r.assignedTo} onChange={(id) => set(i, { assignedTo: id })} config={REF.user} placeholder="Who" />
            {!project && <EntitySelect className="md:col-span-3" value={r.project} onChange={(id) => set(i, { project: id })} config={REF.activeProject} placeholder="Site (optional)" />}
            <input type="date" className={cx("input", project ? "md:col-span-3" : "md:col-span-2")} value={r.dueDate} onChange={(e) => set(i, { dueDate: e.target.value })} aria-label="Due date" />
            <select className={cx("input", project ? "md:col-span-3" : "md:col-span-1")} value={r.priority} onChange={(e) => set(i, { priority: e.target.value })} aria-label="How urgent">
              {withCurrent(TASK_PRIORITY, r.priority).map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        ))}
        <div className="flex justify-between pt-1">
          <Button size="sm" variant="secondary" icon={<Plus className="size-4" />} onClick={() => setRows((r) => [...r, blank()])}>
            Add row
          </Button>
          <Button loading={saving} icon={<Check className="size-4" />} onClick={submit}>
            Give out tasks
          </Button>
        </div>
      </div>
    </Card>
  );
}

/* ---------------------------------- Page --------------------------------- */
type View = "mine" | "assigned" | "team" | "board" | "workload" | "allot";

export function TasksView({ project, embedded }: { project?: string; embedded?: boolean }) {
  const { user, can } = useAuth();
  const toast = useToast();
  const [view, setView] = useState<View>(project ? "team" : "mine");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Record<string, any>>({ status: OPEN_STATUSES });
  const [due, setDue] = useState("");
  const [range, setRange] = useState({ from: "", to: "" });
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get("open")) setOpenId(sp.get("open"));
    if (sp.get("view") === "team" && can("tasks:all")) setView("team");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pickDue = (v: string) => (setDue(v), setPage(1));
  const dueParams = due === "range" ? { ...(range.from ? { from: range.from } : {}), ...(range.to ? { to: range.to } : {}) } : due ? { due } : {};
  const scope = view === "mine" ? { assignedTo: user?.id } : view === "assigned" ? { assignedBy: user?.id } : {};
  const base = { q, project, ...scope, ...filters };
  const listing = ["mine", "assigned", "team"].includes(view);
  // wait for the user id so "My tasks" never briefly lists everyone's tasks
  const { rows, meta, loading, mutate, error } = useList(listing && user ? "/tasks" : null, { ...base, ...dueParams, page, limit: 50 });
  const summary = useOne<Record<string, number>>(listing && user ? `/tasks/summary${qs(base)}` : null, { keepPreviousData: true });
  const refresh = () => (mutate(), summary.mutate());

  const toggle = async (t: any) => {
    const next = t.status === "done" ? "todo" : "done";
    try {
      await api.patch(`/tasks/${t.id}`, { status: next });
      toast.success(next === "done" ? "Task done ✓" : "Task re-opened");
      refresh();
      invalidate("/dashboard");
    } catch (e) {
      toast.error(e);
    }
  };

  const views = [
    ...(project ? [] : [{ value: "mine" as View, label: "My tasks" }, { value: "assigned" as View, label: "Given by me" }]),
    ...(can("tasks:all") || project ? [{ value: "team" as View, label: project ? "List" : "Everyone" }] : []),
    { value: "board" as View, label: "Board" },
    ...(can("tasks:all") && !project ? [{ value: "workload" as View, label: "Team load" }] : []),
    ...(can("tasks:write") ? [{ value: "allot" as View, label: "Daily allotment" }] : []),
  ];

  const s = summary.data;
  const emptyTitle = due === "today" ? "Nothing due today" : due === "overdue" ? "Nothing is late" : due ? "No tasks for these dates" : "No tasks here";

  return (
    <div>
      {!embedded && (
        <PageHeader
          title="Tasks"
          subtitle="Plan the day, give work to the team and tick it off when it's done."
          actions={
            can("tasks:write") && (
              <Button icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>
                New task
              </Button>
            )
          }
        />
      )}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Segmented options={views} value={view} onChange={(v) => (setView(v), setPage(1))} />
        {embedded && can("tasks:write") && (
          <Button size="sm" className="ml-auto" icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>
            New task
          </Button>
        )}
      </div>

      {view === "mine" && <MyDay name={user?.name} summary={s} due={due} onPick={pickDue} />}

      {listing && (
        <div className="card">
          <div className="space-y-3 border-b border-line p-3 sm:p-4">
            <div className="flex flex-wrap items-center gap-2">
              <SearchBox value={q} onChange={(v) => (setQ(v), setPage(1))} placeholder="Search tasks…" />
              <select className="input w-full sm:w-auto" value={filters.status ?? ""} onChange={(e) => (setFilters((f) => ({ ...f, status: e.target.value })), setPage(1))} aria-label="Status">
                <option value={OPEN_STATUSES}>Open tasks</option>
                <option value="done">Done</option>
                <option value="">Everything</option>
                {TASK_STATUS.filter((x) => x.value !== "done").map((x) => (
                  <option key={x.value} value={x.value}>
                    Only “{x.label}”
                  </option>
                ))}
              </select>
              <FilterBar
                filters={[
                  { name: "priority", label: "How urgent", options: TASK_PRIORITY },
                  ...(view === "team" ? [{ name: "assignedTo", label: "Person", ref: REF.user }] : []),
                  ...(!project ? [{ name: "project", label: "Site", ref: REF.project }] : []),
                ]}
                values={filters}
                onChange={(k, v) => (setFilters((f) => ({ ...f, [k]: v })), setPage(1))}
              />
            </div>
            <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5" role="group" aria-label="Due date">
              {DUE_CHIPS.map((c) => {
                const n = c.count ? s?.[c.count] : undefined;
                return (
                  <Chip key={c.value} active={due === c.value} onClick={() => pickDue(c.value)}>
                    {c.value === "range" && <CalendarDays className="size-3.5" />}
                    {c.label}
                    {n !== undefined && (
                      <span
                        className={cx(
                          "rounded-full px-1.5 text-[11px] tabular-nums",
                          due === c.value ? "bg-white/20 text-white" : c.value === "overdue" && n > 0 ? "bg-red-100 text-red-700" : c.value === "today" && n > 0 ? "bg-amber-100 text-amber-800" : "bg-stone-100 text-stone-500"
                        )}
                      >
                        {n}
                      </span>
                    )}
                  </Chip>
                );
              })}
            </div>
            {due === "range" && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-stone-50 px-3 py-2">
                <span className="text-xs font-medium text-muted">Due from</span>
                <input type="date" className="input h-8 w-auto py-1" value={range.from} max={range.to || undefined} onChange={(e) => (setRange((r) => ({ ...r, from: e.target.value })), setPage(1))} aria-label="From date" />
                <span className="text-xs text-muted">to</span>
                <input type="date" className="input h-8 w-auto py-1" value={range.to} min={range.from || undefined} onChange={(e) => (setRange((r) => ({ ...r, to: e.target.value })), setPage(1))} aria-label="To date" />
              </div>
            )}
          </div>
          {loading && !rows.length ? (
            <Loading />
          ) : error && !rows.length ? (
            <LoadError error={error} onRetry={() => mutate()} />
          ) : rows.length ? (
            <TaskList rows={rows} onOpen={setOpenId} onToggle={toggle} hideSite={!!project} />
          ) : (
            <Empty
              icon={<CalendarDays className="size-5" />}
              title={emptyTitle}
              hint={view === "mine" ? "Tasks given to you show up here, earliest first." : "Try another date or filter."}
              action={
                can("tasks:write") ? (
                  <Button size="sm" icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>
                    New task
                  </Button>
                ) : undefined
              }
            />
          )}
          {meta && meta.pages > 1 && <Pagination page={meta.page} pages={meta.pages} total={meta.total} onPage={setPage} />}
        </div>
      )}
      {view === "board" && <Board params={{ q, project, ...(can("tasks:all") || project ? {} : { assignedTo: user?.id }), ...dueParams }} onOpen={setOpenId} />}
      {view === "workload" && <Workload onPick={(id) => (setView("team"), setFilters((f) => ({ ...f, assignedTo: id })))} />}
      {view === "allot" && <Allotment project={project} onDone={() => setView(project ? "team" : "assigned")} />}

      <TaskDrawer
        open={!!openId}
        id={openId}
        onClose={() => (setOpenId(null), new URLSearchParams(window.location.search).has("open") && window.history.replaceState(null, "", window.location.pathname))}
        onSaved={refresh}
      />
      <TaskDrawer open={creating} id={null} onClose={() => setCreating(false)} defaults={project ? { project } : undefined} onSaved={refresh} />
    </div>
  );
}

export function TasksPage() {
  return <TasksView />;
}
