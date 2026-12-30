/**
 * Mood photos for the public website (royalty-free, Unsplash licence). They set the look of the pages –
 * they are NOT shown as LA-VISTA's own projects. Real projects come from the ERP → Website.
 */
import about from "../../../public/site/about.jpg";
import bathroom from "../../../public/site/bathroom.jpg";
import bedroom from "../../../public/site/bedroom.jpg";
import contact from "../../../public/site/contact.jpg";
import cta from "../../../public/site/cta.jpg";
import dining from "../../../public/site/dining.jpg";
import hero from "../../../public/site/hero.jpg";
import kitchen from "../../../public/site/kitchen.jpg";
import living from "../../../public/site/living.jpg";
import office from "../../../public/site/office.jpg";
import sketchBedroom from "../../../public/site/sketch-bedroom.jpg";
import sketchDining from "../../../public/site/sketch-dining.jpg";
import sketchKitchen from "../../../public/site/sketch-kitchen.jpg";
import sketchLiving from "../../../public/site/sketch-contact.jpg";
import studio from "../../../public/site/studio.jpg";
import turnkey from "../../../public/site/turnkey.jpg";

export const IMG = { about, bathroom, bedroom, contact, cta, dining, hero, kitchen, living, office, studio, turnkey };

/** Pencil drawings made from the photos above (scripts/make-sketches.mjs) – same size, so they line up exactly. */
export const SKETCHES = [
  { id: "dining", label: "Dining", photo: dining, sketch: sketchDining },
  { id: "kitchen", label: "Kitchen", photo: kitchen, sketch: sketchKitchen },
  { id: "bedroom", label: "Bedroom", photo: bedroom, sketch: sketchBedroom },
  { id: "living", label: "Living", photo: contact, sketch: sketchLiving },
];
