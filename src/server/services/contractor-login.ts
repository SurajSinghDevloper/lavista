/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * A contractor's own app login.
 *
 * The contractor and the person who signs in are the same: the Contractors form can create a login
 * (role "contractor") or attach a login that already exists in Team. The login then sees the sites
 * of that contractor's work orders (see auth.ts → contractorSites and core.ts → projectFilter).
 * The link lives on the user: User.contractor.
 */
import "server-only";
import { labelOf, TRADES } from "@/lib/constants";
import { can } from "@/lib/permissions";
import { hashPassword, passwordProblem, revokeAllSessions, type AuthUser } from "../auth";
import { badRequest, forbidden, notFound } from "../http";
import { User } from "../models";
import { audit } from "./core";

export type LoginInput = { mode?: "none" | "new" | "existing"; email?: string; password?: string; user?: string | null } | undefined;
type Prepared = { mode: "new"; email?: string; phone?: string; passwordHash: string } | { mode: "existing"; userId: string } | null;

/** Placeholder address for a login without email – ".invalid" can never receive mail; they sign in with their phone. */
const NO_EMAIL_DOMAIN = "contractor.invalid";
export const isPlaceholderEmail = (email?: string) => !!email && email.endsWith(`@${NO_EMAIL_DOMAIN}`);

/**
 * Check everything BEFORE the contractor is saved, so a bad password or a taken phone number
 * doesn't leave a contractor without the login that was asked for.
 */
export async function prepareContractorLogin(
  input: LoginInput,
  contractor: { _id?: unknown; phone?: string | null },
  user: AuthUser
): Promise<Prepared> {
  const mode = input?.mode;
  if (!mode || mode === "none") return null;
  if (!can(user.permissions, "users:write")) throw forbidden("Only someone who manages Team logins can give a contractor a login.");
  if (contractor._id && (await User.exists({ contractor: contractor._id }))) {
    throw badRequest("This contractor already has a login. Reset its password or switch it off in Team.");
  }

  if (mode === "existing") {
    if (!input?.user) throw badRequest("Choose the team member whose login this contractor will use.");
    const u = await User.findById(input.user).select("name role contractor").lean<any>();
    if (!u) throw notFound("That team member could not be found.");
    if (String(u._id) === user.id) throw badRequest("You can't use your own login for a contractor – it would lose access to everything else.");
    if (u.role === "admin") throw badRequest("An admin login can't be used as a contractor's login.");
    if (u.contractor && String(u.contractor) !== String(contractor._id ?? "")) throw badRequest(`${u.name}'s login already belongs to another contractor.`);
    return { mode, userId: String(u._id) };
  }

  const phone = contractor.phone?.trim() || undefined;
  const email = input?.email?.trim().toLowerCase() || undefined;
  if (!phone && !email) throw badRequest("Add the contractor's phone number (they sign in with it), or a login email.");
  const problem = passwordProblem(input?.password ?? "");
  if (problem) throw badRequest(`Login password: ${problem.charAt(0).toLowerCase()}${problem.slice(1)}.`);
  if (email && (await User.exists({ email }))) throw badRequest("Another login already uses this email. Choose “Use a login already in Team” instead, or another email.");
  // sign-in looks people up by phone too, so two logins can't share one
  if (phone && (await User.exists({ phone }))) {
    throw badRequest("Another login already uses this phone number. Choose “Use a login already in Team” instead, or change the number.");
  }
  return { mode, email, phone, passwordHash: await hashPassword(input!.password!) };
}

/** Create / attach the login once the contractor exists. */
export async function applyContractorLogin(doc: any, prepared: Prepared, user: AuthUser, ip?: string) {
  if (!prepared) return;
  if (prepared.mode === "existing") {
    const u = await User.findById(prepared.userId);
    if (!u) return;
    u.contractor = doc._id;
    if (u.role !== "contractor") {
      u.role = "contractor"; // their access becomes a contractor's: only their own sites
      u.tokenVersion = (u.tokenVersion ?? 0) + 1;
    }
    await u.save();
    await audit(user, "update", "User", u._id, `Linked ${u.name}'s login to contractor ${doc.name}`, { ip });
    return;
  }
  let email = prepared.email;
  if (!email) {
    const base = String(doc.contractorNo || doc._id).toLowerCase();
    email = `${base}@${NO_EMAIL_DOMAIN}`;
    if (await User.exists({ email })) email = `${base}-${String(doc._id).slice(-6)}@${NO_EMAIL_DOMAIN}`;
  }
  const u = await User.create({
    name: doc.name,
    email,
    phone: prepared.phone,
    passwordHash: prepared.passwordHash,
    role: "contractor",
    designation: labelOf(TRADES, doc.trade) || "Contractor",
    mustChangePassword: true, // they pick their own password at first sign-in
    contractor: doc._id,
  });
  await audit(user, "create", "User", u._id, `Created a login for contractor ${doc.name}`, { ip });
}

/** Before a contractor's phone changes: their login takes the new number too, so no other login may have it. */
export async function checkLoginPhone(contractorId: unknown, phone?: string | null) {
  if (!phone) return;
  const login = await User.findOne({ contractor: contractorId }).select("_id phone").lean<any>();
  if (!login || login.phone === phone) return;
  if (await User.exists({ phone, _id: { $ne: login._id } })) {
    throw badRequest("Another login already uses this phone number, so the contractor's login can't switch to it. Use a different number.");
  }
}

/**
 * Keep the contractor's login in step with the contractor: same name and phone (they sign in with it),
 * and a contractor marked inactive can't sign in any more.
 */
export async function syncContractorLogin(doc: any, before: any) {
  const u = await User.findOne({ contractor: doc._id });
  if (!u || u.role !== "contractor") return;
  let changed = false;
  if (doc.name !== before.name) {
    u.name = doc.name;
    changed = true;
  }
  if (doc.phone && doc.phone !== u.phone) {
    u.phone = doc.phone;
    changed = true;
  }
  if (before.isActive !== false && doc.isActive === false && u.isActive) {
    u.isActive = false;
    u.tokenVersion = (u.tokenVersion ?? 0) + 1;
    changed = true;
    await revokeAllSessions(String(u._id), "contractor_inactive");
  } else if (before.isActive === false && doc.isActive !== false && !u.isActive) {
    u.isActive = true;
    changed = true;
  }
  if (changed) await u.save();
}

/** A deleted contractor's login keeps its history but no longer sees any site. */
export async function unlinkContractorLogin(contractorId: unknown) {
  await User.updateMany({ contractor: contractorId }, { $unset: { contractor: 1 } });
}
