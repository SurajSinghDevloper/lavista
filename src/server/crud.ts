/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { Types } from "mongoose";
import type { ZodType } from "zod";
import type { Resource } from "@/lib/permissions";
import { api, assertId, created, escapeRegex, isObjectId, listParams, notFound, ok, parseBody, type Ctx } from "./http";
import type { AnyModel } from "./models/_base";
import { serialize } from "./models/_base";
import { assertProjectAccess, audit, diff, nextNumber, projectScopedFilter } from "./services/core";

export type FilterKind = "string" | "id" | "bool" | "list" | "number";

export type CrudConfig = {
  model: AnyModel;
  resource: Resource;
  entity: string; // name used in audit log
  createSchema?: ZodType<any>;
  updateSchema?: ZodType<any>;
  search?: string[];
  filters?: Record<string, FilterKind>;
  /** A filter that should match any of several fields, e.g. trade → ["trade", "rates.trade"]. */
  filterFields?: Record<string, string[]>;
  /** Field used for ?from=&to= date range filtering. */
  dateField?: string;
  sortable?: string[];
  defaultSort?: string;
  /** Sorting ascending by one of these fields puts records without a value LAST (MongoDB puts them first). */
  nullsLast?: string[];
  /** Extra list filters read from the query string, e.g. ?due=overdue. */
  listFilter?: (sp: URLSearchParams, ctx: Ctx) => Record<string, unknown>[];
  populate?: any;
  listPopulate?: any;
  listSelect?: string;
  numbering?: { field: string; prefix: string; fy?: boolean };
  /** Set to the current user on create (e.g. "createdBy"). */
  ownerField?: string;
  /** Extra restriction for list/get/update/delete. */
  scope?: (ctx: Ctx) => Promise<Record<string, unknown>> | Record<string, unknown>;
  /** Restrict by accessible sites through the `project` field. "optional" allows records without project. */
  projectScoped?: boolean | "optional";
  label?: (doc: any) => string;
  /** Last change to a record before it is sent (list + get), e.g. hide fields this user shouldn't see. */
  present?: (doc: any, ctx: Ctx) => any;
  auditFields?: string[];
  beforeCreate?: (data: any, ctx: Ctx) => Promise<any> | any;
  afterCreate?: (doc: any, ctx: Ctx) => Promise<void> | void;
  beforeUpdate?: (data: any, existing: any, ctx: Ctx) => Promise<any> | any;
  afterUpdate?: (doc: any, before: any, ctx: Ctx) => Promise<void> | void;
  beforeDelete?: (doc: any, ctx: Ctx) => Promise<void> | void;
  afterDelete?: (doc: any, ctx: Ctx) => Promise<void> | void;
};

export async function scopeFor(cfg: CrudConfig, ctx: Ctx) {
  const parts: Record<string, unknown>[] = [];
  if (cfg.projectScoped) {
    const f = await projectScopedFilter(ctx.user, { allowNoProject: cfg.projectScoped === "optional" });
    if (Object.keys(f).length) parts.push(f);
  }
  if (cfg.scope) {
    const f = await cfg.scope(ctx);
    if (f && Object.keys(f).length) parts.push(f);
  }
  if (!parts.length) return {};
  if (parts.length === 1) return parts[0];
  return { $and: parts };
}

/** `params` overrides the request's query string (e.g. the task summary drops the date filters). */
export function buildListFilter(cfg: CrudConfig, ctx: Ctx, params?: URLSearchParams) {
  const fromReq = listParams(ctx.req);
  const sp = params ?? fromReq.sp;
  const q = params ? (params.get("q") || "").trim().slice(0, 100) : fromReq.q;
  const and: Record<string, unknown>[] = [];
  if (q && cfg.search?.length) {
    const rx = new RegExp(escapeRegex(q), "i");
    and.push({ $or: cfg.search.map((f) => ({ [f]: rx })) });
  }
  for (const [key, kind] of Object.entries(cfg.filters ?? {})) {
    const raw = sp.get(key);
    if (raw === null || raw === "") continue;
    if (kind === "id") {
      if (raw === "none") and.push({ [key]: null });
      else if (isObjectId(raw)) and.push({ [key]: new Types.ObjectId(raw) });
    } else if (kind === "bool") and.push({ [key]: raw === "true" });
    else if (kind === "number") {
      const n = Number(raw);
      if (Number.isFinite(n)) and.push({ [key]: n });
    } else if (kind === "list") {
      const vals = raw.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 30);
      const cond = vals.length === 1 ? vals[0] : { $in: vals };
      const fields = cfg.filterFields?.[key];
      and.push(fields?.length ? { $or: fields.map((f) => ({ [f]: cond })) } : { [key]: cond });
    } else and.push({ [key]: String(raw).slice(0, 100) });
  }
  if (cfg.dateField) {
    const from = sp.get("from");
    const to = sp.get("to");
    const range: Record<string, Date> = {};
    // A date-only value means that India day (IST = UTC+05:30, no DST), whatever the server TZ:
    // from = 00:00 IST, to = 23:59:59.999 IST. Date.parse reads "YYYY-MM-DD" as 00:00 UTC.
    const IST_MS = 330 * 60_000;
    const dateOnly = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
    if (from && !isNaN(Date.parse(from))) range.$gte = dateOnly(from) ? new Date(Date.parse(from) - IST_MS) : new Date(from);
    if (to && !isNaN(Date.parse(to))) range.$lte = dateOnly(to) ? new Date(Date.parse(to) + 86_400_000 - IST_MS - 1) : new Date(to);
    if (Object.keys(range).length) and.push({ [cfg.dateField]: range });
  }
  if (cfg.listFilter) and.push(...cfg.listFilter(sp, ctx));
  return and;
}

/** "-comments -files" → { comments: 0, files: 0 } (only exclusions are supported in the aggregate path). */
function exclusionProjection(select?: string) {
  const parts = (select ?? "").split(/\s+/).filter(Boolean);
  if (!parts.length || parts.some((p) => !p.startsWith("-"))) return null;
  return Object.fromEntries(parts.map((p) => [p.slice(1), 0]));
}

async function populated(cfg: CrudConfig, id: unknown) {
  let query = cfg.model.findById(id);
  if (cfg.populate) query = query.populate(cfg.populate);
  return serialize(await query.lean());
}

export function crud(cfg: CrudConfig) {
  const label = (d: any) => cfg.label?.(d) ?? d?.name ?? d?.title ?? d?.[cfg.numbering?.field ?? "_id"] ?? "";

  const list = api({ perm: `${cfg.resource}:read` }, async (ctx) => {
    const { page, limit, skip } = listParams(ctx.req);
    const { sort } = listParams(ctx.req, { sortable: cfg.sortable, defaultSort: cfg.defaultSort });
    const scope = await scopeFor(cfg, ctx);
    const and = [...buildListFilter(cfg, ctx), ...(Object.keys(scope).length ? [scope] : [])];
    const filter = and.length ? { $and: and } : {};
    const pop = cfg.listPopulate ?? cfg.populate;
    const sortField = sort.replace(/^-/, "");
    const projection = exclusionProjection(cfg.listSelect);
    let rows: any[];
    let total: number;
    if (!sort.startsWith("-") && cfg.nullsLast?.includes(sortField) && (projection || !cfg.listSelect)) {
      // ascending, but records without the value go to the end (e.g. tasks without a due date)
      const pipeline: any[] = [
        { $match: filter },
        { $addFields: { _noValue: { $cond: [{ $ifNull: [`$${sortField}`, false] }, 0, 1] } } },
        { $sort: { _noValue: 1, [sortField]: 1, createdAt: 1, _id: 1 } },
        { $skip: skip },
        { $limit: limit },
        { $project: { _noValue: 0, ...(projection ?? {}) } },
      ];
      [rows, total] = await Promise.all([cfg.model.aggregate(pipeline), cfg.model.countDocuments(filter)]);
      if (pop) rows = await cfg.model.populate(rows, pop);
    } else {
      let query = cfg.model.find(filter).sort(sort).skip(skip).limit(limit);
      if (cfg.listSelect) query = query.select(cfg.listSelect);
      if (pop) query = query.populate(pop);
      [rows, total] = await Promise.all([query.lean(), cfg.model.countDocuments(filter)]);
    }
    const out = serialize(rows) as any[];
    return ok(cfg.present ? out.map((r) => cfg.present!(r, ctx)) : out, { meta: { page, limit, total, pages: Math.ceil(total / limit) } });
  });

  const get = api({ perm: `${cfg.resource}:read` }, async (ctx) => {
    const id = assertId(ctx.params.id);
    const scope = await scopeFor(cfg, ctx);
    let query = cfg.model.findOne({ _id: id, ...scope });
    if (cfg.populate) query = query.populate(cfg.populate);
    const doc = await query.lean();
    if (!doc) throw notFound(`This ${cfg.entity.toLowerCase()} could not be found. It may have been deleted, or you may not have access to it.`);
    return cfg.present ? cfg.present(serialize(doc), ctx) : serialize(doc);
  });

  const create = api({ perm: `${cfg.resource}:write` }, async (ctx) => {
    if (!cfg.createSchema) throw notFound();
    let data: any = await parseBody(ctx.req, cfg.createSchema);
    if (cfg.projectScoped && data.project) await assertProjectAccess(ctx.user, data.project);
    if (cfg.numbering && !data[cfg.numbering.field]) {
      // FY-numbered documents (receipts, bills) take the year of their own date, not of the day they were typed in
      const docDate = cfg.numbering.fy && cfg.dateField ? data[cfg.dateField] : undefined;
      data[cfg.numbering.field] = await nextNumber(cfg.numbering.prefix, { fy: cfg.numbering.fy, date: docDate });
    }
    if (cfg.ownerField) data[cfg.ownerField] = ctx.user.id;
    if (cfg.beforeCreate) data = await cfg.beforeCreate(data, ctx);
    const doc = await cfg.model.create(data);
    if (cfg.afterCreate) await cfg.afterCreate(doc, ctx);
    await audit(ctx.user, "create", cfg.entity, doc._id, `Created ${cfg.entity} ${label(doc)}`.trim(), {
      project: doc.project,
      ip: ctx.ip,
    });
    return created(await populated(cfg, doc._id));
  });

  const update = api({ perm: `${cfg.resource}:write` }, async (ctx) => {
    if (!cfg.updateSchema) throw notFound();
    const id = assertId(ctx.params.id);
    let data: any = await parseBody(ctx.req, cfg.updateSchema);
    const scope = await scopeFor(cfg, ctx);
    const doc = await cfg.model.findOne({ _id: id, ...scope });
    if (!doc) throw notFound(`This ${cfg.entity.toLowerCase()} could not be found. It may have been deleted, or you may not have access to it.`);
    if (cfg.projectScoped && data.project && String(data.project) !== String(doc.project)) {
      await assertProjectAccess(ctx.user, data.project);
    }
    const before = doc.toObject();
    if (cfg.beforeUpdate) data = await cfg.beforeUpdate(data, doc, ctx);
    if (cfg.numbering) delete data[cfg.numbering.field];
    if (cfg.ownerField) delete data[cfg.ownerField];
    doc.set(data);
    await doc.save();
    if (cfg.afterUpdate) await cfg.afterUpdate(doc, before, ctx);
    const keys = cfg.auditFields ?? Object.keys(data).filter((k) => !["items", "measurements"].includes(k));
    const changes = diff(before, doc.toObject(), keys);
    if (Object.keys(changes).length || data.items) {
      await audit(ctx.user, "update", cfg.entity, doc._id, `Updated ${cfg.entity} ${label(doc)}`.trim(), {
        project: doc.project,
        changes,
        ip: ctx.ip,
      });
    }
    return populated(cfg, doc._id);
  });

  const remove = api({ perm: `${cfg.resource}:delete` }, async (ctx) => {
    const id = assertId(ctx.params.id);
    const scope = await scopeFor(cfg, ctx);
    const doc = await cfg.model.findOne({ _id: id, ...scope });
    if (!doc) throw notFound(`This ${cfg.entity.toLowerCase()} could not be found. It may have been deleted, or you may not have access to it.`);
    if (cfg.beforeDelete) await cfg.beforeDelete(doc, ctx);
    await doc.deleteOne();
    if (cfg.afterDelete) await cfg.afterDelete(doc, ctx);
    await audit(ctx.user, "delete", cfg.entity, doc._id, `Deleted ${cfg.entity} ${label(doc)}`.trim(), {
      project: doc.project,
      ip: ctx.ip,
    });
    return { id };
  });

  return { list, get, create, update, remove };
}
