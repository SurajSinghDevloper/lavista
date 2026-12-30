/**
 * Texts of the website's detail pages: services, "why us" and the steps of our process.
 * Every page links to these by slug, so a new entry here gets its own page, menu links and sitemap entry.
 */
import { ClipboardList, Factory, Handshake, KeyRound, PenTool, Ruler, ScanEye, Sparkles, type LucideIcon } from "lucide-react";
import type { StaticImageData } from "next/image";
import { IMG } from "./images";

type Block = { title: string; text: string };

/* -------------------------------- Services -------------------------------- */
export type Service = {
  slug: string;
  title: string;
  /** Shown on cards. */
  text: string;
  img: StaticImageData;
  headline: string;
  intro: string;
  about: string[];
  includes: string[];
  points: Block[];
  /** Which published projects belong here: "Scope of work" values and project categories from the ERP. */
  scopes: string[];
  categories: string[];
  /** Pre-selected in the contact form. */
  propertyType?: string;
};

export const SERVICES: Service[] = [
  {
    slug: "living-rooms",
    title: "Living rooms",
    text: "TV units, false ceilings, lighting and layered décor for the room everyone gathers in.",
    img: IMG.living,
    headline: "Living rooms made for being together.",
    intro: "The room your guests see first and your family uses most — planned around how you sit, talk, watch and relax.",
    about: [
      "A good living room starts with the layout: where the sofa sits, how people walk through, where the light falls and what you see when you come in. We work that out on plan before choosing a single finish.",
      "Then we bring the ceiling, lighting, TV wall, storage and soft furnishings together in 3D, so the room feels like one idea and not a collection of separate purchases.",
    ],
    includes: ["TV and media units", "False ceiling and cove lighting", "Wall panelling and feature walls", "Sofas, tables and seating layout", "Display and closed storage", "Curtains, rugs and décor"],
    points: [
      { title: "Layered lighting", text: "General, accent and mood lighting on separate switches, so one room suits a film, a party or a quiet evening." },
      { title: "Wires out of sight", text: "TV, set-top box, router and speaker points are planned early, so cables stay hidden." },
      { title: "Room to move", text: "Furniture sizes are checked on plan, so the room looks full of life but never crowded." },
    ],
    scopes: ["living", "false_ceiling"],
    categories: [],
  },
  {
    slug: "modular-kitchens",
    title: "Modular kitchens",
    text: "Made in our factory — ergonomic, easy to clean, with storage for everything.",
    img: IMG.kitchen,
    headline: "Kitchens that work as well as they look.",
    intro: "Planned around the way you cook, made in our own factory and fitted by our own team.",
    about: [
      "We begin with your routine: who cooks, how often, what you store and which appliances you use. That decides the layout — L-shaped, U-shaped, parallel, straight or with an island — and where every drawer goes.",
      "The cabinets are made to your exact measurements in our factory and assembled on site. You choose the materials, colours, hardware and counter, and each one is listed in your quotation.",
    ],
    includes: ["Base, wall and tall units", "Drawers, baskets and corner solutions", "Counter and backsplash", "Sink, hob and chimney planning", "Under-cabinet lighting", "Electrical and plumbing points"],
    points: [
      { title: "Easy working triangle", text: "Sink, hob and fridge are placed so you walk less and nobody gets in the way." },
      { title: "Storage planned by item", text: "Places for tall bottles, heavy vessels, spices and small appliances are decided before the cabinets are made." },
      { title: "Simple to keep clean", text: "Finishes and joints are chosen for Indian cooking, with surfaces that wipe down easily." },
    ],
    scopes: ["kitchen"],
    categories: ["kitchen"],
  },
  {
    slug: "bedrooms-wardrobes",
    title: "Bedrooms & wardrobes",
    text: "Calm bedrooms with made-to-measure wardrobes, beds and headboards.",
    img: IMG.bedroom,
    headline: "Calm bedrooms, with a place for everything.",
    intro: "Master bedrooms, kids' rooms and guest rooms with wardrobes made to fit your walls and your clothes.",
    about: [
      "A bedroom should help you switch off. We keep the palette quiet, plan soft lighting you can reach from the bed and make sure storage disappears into the room.",
      "Wardrobes are made to measure in our factory. We plan the inside with you — hanging, shelves, drawers, lockers and lofts — so the space suits what you actually own.",
    ],
    includes: ["Sliding and hinged wardrobes", "Walk-in wardrobes and lofts", "Beds with storage", "Headboards and wall panelling", "Dressing and study units", "Kids' rooms"],
    points: [
      { title: "Made to measure", text: "Wardrobes are built to your wall and ceiling height, using corners that ready-made furniture wastes." },
      { title: "Planned inside first", text: "We agree the inside layout before the shutters, because that is what you use every day." },
      { title: "Rooms that grow", text: "Kids' rooms are planned so they can change as your children do." },
    ],
    scopes: ["bedroom", "wardrobe"],
    categories: [],
  },
  {
    slug: "bathrooms",
    title: "Bathrooms",
    text: "Vanities, fittings and tiling detailed properly, so they stay beautiful.",
    img: IMG.bathroom,
    headline: "Bathrooms detailed to stay beautiful.",
    intro: "Clean lines, sensible storage and the hidden work — slopes, plumbing and waterproofing — planned with care.",
    about: [
      "Bathrooms are small rooms with a lot going on. We plan the plumbing, electrical points, tile layout and ventilation together, so everything lines up and nothing is an afterthought.",
      "Whether it is a new home or a renovation, you see the tiles, fittings, vanity and lighting together in 3D before work begins.",
    ],
    includes: ["Vanities and storage", "Wall and floor tiling", "Sanitaryware and fittings", "Shower partitions", "Mirrors and lighting", "Plumbing and waterproofing work"],
    points: [
      { title: "Dry and wet areas", text: "Separating the shower keeps the rest of the bathroom dry, safer and easier to clean." },
      { title: "Tiles planned on paper", text: "Tile layouts are drawn first, so cuts fall where they are least visible." },
      { title: "Storage that hides", text: "Vanities, niches and mirror cabinets keep counters clear." },
    ],
    scopes: ["bathroom"],
    categories: [],
  },
  {
    slug: "dining-foyer",
    title: "Dining & foyer",
    text: "Dining spaces, crockery units and entrances that welcome you home.",
    img: IMG.dining,
    headline: "A warm welcome, and a table to gather around.",
    intro: "Entrances that set the mood and dining spaces that suit both weekday meals and full-house celebrations.",
    about: [
      "The foyer is small, but it does a lot: shoes, keys, bags and first impressions. We design it to stay tidy, with seating, storage and a mirror or feature wall.",
      "In the dining area we size the table to your family and your room, place the light right above it and add crockery or bar storage within easy reach.",
    ],
    includes: ["Foyer and shoe units", "Crockery and bar units", "Dining tables and seating", "Pendant lighting", "Mirrors and wall features", "Partitions and screens"],
    points: [
      { title: "Tidy from the door", text: "Closed shoe storage and a place for keys keep the entrance clear." },
      { title: "The right table size", text: "We check the space around the chairs, so everyone can sit and move comfortably." },
      { title: "Connected, not crowded", text: "Light partitions separate dining from living without closing the home in." },
    ],
    scopes: ["full_home"],
    categories: [],
  },
  {
    slug: "offices-commercial",
    title: "Offices & commercial",
    text: "Workspaces, offices and showrooms planned for focus, flow and your brand.",
    img: IMG.office,
    headline: "Workspaces that work for your people and your brand.",
    intro: "Offices, shops and showrooms planned around your team, your customers and your working day.",
    about: [
      "We start with how the space is used: how many people, which teams sit together, where visitors wait and what needs privacy. The layout follows from that.",
      "Partitions, workstations, storage, lighting, electrical and data points are planned together, and our own team carries out the work on site.",
    ],
    includes: ["Workstations and cabins", "Reception and waiting areas", "Meeting and conference rooms", "Shop and showroom displays", "Partitions and ceilings", "Lighting, electrical and data points"],
    points: [
      { title: "Planned for flow", text: "Customers, staff and deliveries each get a clear path through the space." },
      { title: "Your brand, built in", text: "Colours, materials and signage positions follow your brand from the entrance onwards." },
      { title: "Work planned around you", text: "Tell us your opening date or working hours and we plan the site work with them in mind." },
    ],
    scopes: ["commercial"],
    categories: ["office", "commercial"],
    propertyType: "office",
  },
  {
    slug: "turnkey-interiors",
    title: "Complete turnkey homes",
    text: "Civil changes, electrical, plumbing, carpentry, painting and décor — one team, one plan, one timeline.",
    img: IMG.turnkey,
    headline: "Turnkey interiors, handed over ready to live in.",
    intro: "Hand us the whole home. We design it, make it, build it and give you back the keys.",
    about: [
      "Turnkey means you deal with one team from start to finish. We take care of the design, the civil changes, electrical, plumbing, ceilings, flooring, carpentry, painting and décor.",
      "Because one team plans it all, the work happens in the right order and every room belongs to the same home. You get one quotation, one timeline and one point of contact.",
    ],
    includes: ["Complete 2D and 3D design", "Civil and layout changes", "Electrical and plumbing", "False ceilings, flooring and painting", "Modular kitchen and wardrobes", "Furniture, lighting and décor"],
    points: [
      { title: "One point of contact", text: "No chasing carpenters, electricians and painters separately. You talk to us." },
      { title: "One design throughout", text: "Materials and colours are planned across the whole home, so rooms flow into each other." },
      { title: "Ready to live in", text: "We finish with a quality check and cleaning, so you can move in." },
    ],
    scopes: ["full_home", "renovation", "painting", "flooring"],
    categories: ["apartment", "villa"],
  },
];

/* --------------------------------- Why us --------------------------------- */
export type Feature = {
  slug: string;
  icon: LucideIcon;
  title: string;
  text: string;
  img: StaticImageData;
  headline: string;
  intro: string;
  about: string[];
  points: Block[];
  /** Related services and the process step where it happens. */
  services: string[];
  step: string;
};

export const FEATURES: Feature[] = [
  {
    slug: "3d-design",
    icon: ScanEye,
    title: "See it in 3D first",
    text: "Walk through your home in 3D and change it until it feels right — before any work starts.",
    img: IMG.about,
    headline: "See your home before we build it.",
    intro: "Realistic 3D views of your rooms, so you decide with your eyes and not your imagination.",
    about: [
      "Floor plans are hard to picture. So once the 2D layout is agreed, we prepare 3D views of your rooms with the furniture, colours, materials and lighting we suggest.",
      "You tell us what you like and what you don't, and we refine it with you. Changing a wall colour or a wardrobe on screen is easy; changing it on site is not.",
    ],
    points: [
      { title: "Layout first", text: "We fix the plan in 2D, so sizes and movement are right before we talk about looks." },
      { title: "Then every room in 3D", text: "You see finishes, furniture and lighting together, in your own room." },
      { title: "Approved by you", text: "The design you approve is what our factory and site team work from." },
    ],
    services: ["living-rooms", "bedrooms-wardrobes", "turnkey-interiors"],
    step: "design",
  },
  {
    slug: "factory-made",
    icon: Factory,
    title: "Factory-made modular",
    text: "Kitchens, wardrobes and units are made in our own factory for a precise, lasting finish.",
    img: IMG.kitchen,
    headline: "Made in our own factory, fitted by our own team.",
    intro: "Kitchens, wardrobes and units cut, finished and checked in a workshop — not on your living room floor.",
    about: [
      "Modular work needs accuracy. In our factory, panels are cut and edged on proper machines, in a controlled space, using the measurements taken at your site.",
      "The finished units then come to your home for assembly. That means cleaner joints and edges, and less dust, noise and carpentry work on site.",
    ],
    points: [
      { title: "Made to your measurements", text: "Every unit is made for your walls. Nothing is forced to fit." },
      { title: "Checked before it leaves", text: "Pieces are checked in the factory, so problems are fixed there and not in your home." },
      { title: "One team accountable", text: "The people who make it and the people who fit it are both ours." },
    ],
    services: ["modular-kitchens", "bedrooms-wardrobes", "dining-foyer"],
    step: "execution",
  },
  {
    slug: "clear-quotes",
    icon: ClipboardList,
    title: "Clear, itemised quotes",
    text: "Every material, finish and size written down. No hidden costs, no surprises later.",
    img: IMG.contact,
    headline: "Know what you are paying for.",
    intro: "An itemised quotation that lists the work, the materials and the sizes, agreed before we begin.",
    about: [
      "A single total tells you very little. Our quotation is broken down room by room and item by item, with the material, finish and size of each one.",
      "That makes it easy to see where the money goes and to adjust it to your budget. If you ask for a change later, we tell you the cost and wait for your approval first.",
    ],
    points: [
      { title: "Item by item", text: "Each unit and each type of work has its own line." },
      { title: "Easy to adjust", text: "Change a finish or leave out an item and see what it does to the total." },
      { title: "Changes agreed first", text: "Nothing extra is added without your knowledge and approval." },
    ],
    services: ["turnkey-interiors", "modular-kitchens", "offices-commercial"],
    step: "quotation",
  },
  {
    slug: "daily-updates",
    icon: Sparkles,
    title: "Daily site updates",
    text: "Photos and progress from site, every day, so you always know where your home stands.",
    img: IMG.studio,
    headline: "Always know where your home stands.",
    intro: "Photos and progress from site every day, so you don't have to visit to find out what is happening.",
    about: [
      "Many of our clients are at work, in another city or simply busy. While work is on, our site team records what was done each day, with photos.",
      "You see the progress as it happens, and questions get answered early — when they are still easy to act on.",
    ],
    points: [
      { title: "Photos from site", text: "See the actual work, not just a message saying it is going well." },
      { title: "Stage by stage", text: "Each stage is planned and tracked, so you know what comes next." },
      { title: "Someone to ask", text: "One point of contact for questions, decisions and site visits." },
    ],
    services: ["turnkey-interiors", "offices-commercial", "bathrooms"],
    step: "execution",
  },
];

/* --------------------------------- Process -------------------------------- */
export type Step = { id: string; icon: LucideIcon; title: string; text: string; detail: string; happens: string[]; more?: { href: string; label: string } };

export const STEPS: Step[] = [
  {
    id: "consultation",
    icon: Handshake,
    title: "Consultation",
    text: "We meet, listen to how you live, what you love and the budget you have in mind.",
    detail: "It starts with a conversation. Tell us about your home or office, who uses it, what bothers you today and what you would love to have. The first consultation is free, with no obligation.",
    happens: ["We talk about your needs, style and budget", "You share the floor plan or photos, if you have them", "We suggest how to go ahead"],
    more: { href: "/contact", label: "Book a free consultation" },
  },
  {
    id: "measurement",
    icon: Ruler,
    title: "Site visit & measurement",
    text: "Our team measures every wall, window, beam and point on site — precisely.",
    detail: "Good design depends on correct sizes. We visit the site, measure everything and note the things a floor plan doesn't show, such as beams, ducts and existing electrical and plumbing points.",
    happens: ["Exact measurements of every room", "Beams, points and levels noted", "First ideas discussed on the spot"],
    more: { href: "/services", label: "See what we design" },
  },
  {
    id: "design",
    icon: PenTool,
    title: "2D layout & 3D design",
    text: "Plans first, then realistic 3D views of every room, refined with you.",
    detail: "We agree the layout in 2D, then turn it into 3D views with materials, colours and lighting. You give feedback and we refine the design until it feels right.",
    happens: ["2D furniture layout", "3D views of your rooms", "Changes made with you, then final approval"],
    more: { href: "/why-us/3d-design", label: "How 3D design helps" },
  },
  {
    id: "quotation",
    icon: ClipboardList,
    title: "Clear quotation",
    text: "An itemised quote with materials, brands and finishes, agreed before we begin.",
    detail: "You receive a quotation that lists every item with its material, finish and size. We go through it together and adjust it to your budget before any work starts.",
    happens: ["Item-wise quotation", "Materials and finishes confirmed", "Scope and timeline agreed"],
    more: { href: "/why-us/clear-quotes", label: "What our quotes include" },
  },
  {
    id: "execution",
    icon: Factory,
    title: "Making & execution",
    text: "Modular work made in our factory, site work by our own team, with daily updates.",
    detail: "While civil, electrical and ceiling work goes on at site, your kitchen, wardrobes and units are made in our factory. You get photos and progress from site every day.",
    happens: ["Site work by our own team", "Modular units made in our factory", "Daily photos and progress"],
    more: { href: "/why-us/factory-made", label: "Inside our factory-made work" },
  },
  {
    id: "handover",
    icon: KeyRound,
    title: "Handover",
    text: "A final quality check, cleaning and the keys to a home that is ready to live in.",
    detail: "Before we hand over, we check the work room by room, finish anything that is pending and clean the space. Then we walk through it with you.",
    happens: ["Room-by-room quality check", "Cleaning and finishing touches", "Walk-through with you, and the keys"],
    more: { href: "/portfolio", label: "See finished projects" },
  },
];

/* ---------------------------------- Links --------------------------------- */
export const serviceHref = (slug: string) => `/services/${slug}`;
export const featureHref = (slug: string) => `/why-us/${slug}`;
export const stepHref = (id: string) => `/process#${id}`;
/** Contact form with the topic already filled in. */
export const enquiryHref = (slug: string) => `/contact?service=${slug}`;
export const findService = (slug: unknown) => SERVICES.find((s) => s.slug === slug);

/** The service page for a "Scope of work" value of a project. */
const SCOPE_PAGE: Record<string, string> = {
  full_home: "turnkey-interiors",
  kitchen: "modular-kitchens",
  wardrobe: "bedrooms-wardrobes",
  living: "living-rooms",
  bedroom: "bedrooms-wardrobes",
  bathroom: "bathrooms",
  false_ceiling: "living-rooms",
  painting: "turnkey-interiors",
  flooring: "turnkey-interiors",
  renovation: "turnkey-interiors",
  commercial: "offices-commercial",
};
export const scopeHref = (scope: string) => (SCOPE_PAGE[scope] ? serviceHref(SCOPE_PAGE[scope]) : "/services");
