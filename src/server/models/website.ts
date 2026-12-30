import { defineModel, makeSchema, ObjectId } from "./_base";

/* ------------------------------ Portfolio ------------------------------- */
/** A finished project shown on the public website (Projects page). Managed in the ERP → Website. */
const PortfolioSchema = makeSchema({
  title: { type: String, required: true, trim: true },
  /** Used in the web address: /portfolio/<slug>. Set once, so shared links keep working. */
  slug: { type: String, required: true, unique: true, trim: true },
  category: { type: String, default: "apartment", index: true },
  location: { type: String, trim: true },
  propertyType: { type: String, trim: true }, // e.g. "3 BHK apartment"
  area: { type: String, trim: true }, // e.g. "1,450 sq.ft"
  year: Number,
  summary: String,
  description: String,
  scope: { type: [String], default: [] }, // what was done – values from "Scope of work"
  coverImage: { type: ObjectId, ref: "File" },
  images: [{ type: ObjectId, ref: "File" }],
  clientName: { type: String, trim: true },
  testimonial: String,
  featured: { type: Boolean, default: false, index: true }, // shown on the home page
  published: { type: Boolean, default: true, index: true }, // shown on the website at all
  sortOrder: { type: Number, default: 0 },
  createdBy: { type: ObjectId, ref: "User" },
});
export const Portfolio = defineModel("Portfolio", PortfolioSchema);
