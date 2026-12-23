/**
 * Create (or update) an admin login. Needed when the main admin password was changed and the
 * owner is locked out. Login is by email OR phone, so the "username" is stored as the email.
 *
 *   MONGODB_URI=… ADMIN_USERNAME=ssbc ADMIN_PASS='…' ADMIN_FULLNAME='…' npx tsx scripts/add-admin.ts
 *
 * Idempotent: re-running updates the same account (reactivates it, resets the password, makes it admin).
 */
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const maskUri = (uri: string) => uri.replace(/\/\/([^:@/]+):([^@/]+)@/, "//$1:***@");
// same rules/cost as src/server/auth.ts (imported directly it pulls in a server-only guard)
const passwordProblem = (pw: string) =>
  pw.length < 8 ? "Password must be at least 8 characters" : !/[A-Za-z]/.test(pw) || !/\d/.test(pw) ? "Password must contain letters and numbers" : null;

async function main() {
  const uri = process.env.MONGODB_URI;
  const username = (process.env.ADMIN_USERNAME || "").trim().toLowerCase();
  const pass = process.env.ADMIN_PASS || "";
  const fullName = process.env.ADMIN_FULLNAME || "SSBC Admin";
  if (!uri) throw new Error("Set MONGODB_URI explicitly for this script");
  if (username.length < 3) throw new Error("ADMIN_USERNAME must be at least 3 characters");

  const problem = passwordProblem(pass);
  if (problem) throw new Error(problem);

  const { connectDB } = await import("../src/server/db");
  const { User } = await import("../src/server/models");

  await connectDB();
  console.log(`Target: ${maskUri(uri)}  (database "${mongoose.connection.name}")`);

  const passwordHash = await bcrypt.hash(pass, 12);
  const existing = await User.findOne({ $or: [{ email: username }, { phone: username }] });
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.role = "admin";
    existing.isActive = true;
    existing.failedLogins = 0;
    existing.lockUntil = undefined;
    existing.mustChangePassword = false;
    existing.tokenVersion = (existing.tokenVersion ?? 0) + 1; // invalidate any old tokens
    await existing.save();
    console.log(`✔ Updated existing login "${username}" → admin, password reset, reactivated.`);
  } else {
    await User.create({
      name: fullName,
      email: username, // login field – typed as the "username"
      passwordHash,
      role: "admin",
      designation: "Administrator",
      department: "management",
      isActive: true,
      mustChangePassword: false,
    });
    console.log(`✔ Created admin login "${username}".`);
  }

  // verify the password really works
  const check = await User.findOne({ email: username }).select("+passwordHash role isActive name");
  const okPw = check ? await bcrypt.compare(pass, check.passwordHash) : false;
  console.log(`  verify: role=${check?.role} active=${check?.isActive} passwordValid=${okPw}`);
  const admins = await User.countDocuments({ role: "admin", isActive: true });
  console.log(`  active admins now: ${admins}`);
  if (!okPw) throw new Error("Password verification failed – not usable");
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error("✖", e.message);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
