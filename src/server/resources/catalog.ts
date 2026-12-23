import { z } from "zod";
import { crud } from "../crud";
import { BoqItem } from "../models";
import { zBool, zMoney, zOptOption, zStr, zText } from "../validators";

/**
 * BOQ item library. Access is gated on the `quotations` permission (it feeds quotations),
 * so no new role/permission resource is needed.
 */
const boqBase = {
  name: zStr(200),
  description: zText(2000),
  section: zText(100),
  category: zOptOption,
  unit: z.string().trim().max(20).default("nos"),
  rate: zMoney,
  gstRate: z.coerce.number().min(0).max(100).optional(),
  hsn: zText(20),
  isActive: zBool,
  notes: zText(1000),
};

export const boqItems = crud({
  model: BoqItem,
  resource: "quotations",
  entity: "BOQ item",
  createSchema: z.object(boqBase),
  updateSchema: z.object(boqBase).partial(),
  search: ["name", "description", "section", "hsn"],
  filters: { category: "list", isActive: "bool" },
  sortable: ["createdAt", "name", "rate"],
  defaultSort: "name",
  ownerField: "createdBy",
  label: (d) => d.name,
});
