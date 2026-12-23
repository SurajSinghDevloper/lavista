import { defineModel, makeSchema, ObjectId } from "./_base";

/* ------------------------------- BOQ item -------------------------------- */
/**
 * Reusable Bill-of-Quantities item library. Picking one on a quotation line
 * auto-fills the area/room, description, unit and (default) rate.
 */
const BoqItemSchema = makeSchema({
  name: { type: String, required: true, trim: true }, // shown in the picker e.g. "Base unit with drawers"
  description: { type: String, trim: true }, // detailed text copied onto the quotation line
  section: { type: String, trim: true }, // default area / room e.g. "Kitchen"
  category: { type: String, trim: true }, // trade / work e.g. carpentry
  unit: { type: String, default: "nos" },
  rate: { type: Number, default: 0, min: 0 },
  gstRate: { type: Number, default: 0, min: 0, max: 100 },
  hsn: { type: String, trim: true },
  isActive: { type: Boolean, default: true, index: true },
  notes: String,
  createdBy: { type: ObjectId, ref: "User" },
});
BoqItemSchema.index({ name: 1 });
BoqItemSchema.index({ category: 1 });
export const BoqItem = defineModel("BoqItem", BoqItemSchema);
