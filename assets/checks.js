/* Job checks: what may need doing before the job starts, worked out from the calculator choices.
   One file for everywhere they show: the calculator (assets/app.js), the customer's estimate email and the lead email
   (worker/index.js), and the /owner tracker (worker/owner.js). Customers see them too (Russ, 2 Jan 2027).
   They are prompts, not decisions: the calculator never asks how far next door is or where the drains run, so the wording is "may".
   Rules checked 2 Jan 2027:
   - Party Wall etc. Act 1996, GOV.UK explanatory booklet: notice for digging within 3 m of a neighbour's BUILDING and deeper than its
     foundations (6 m for very deep ones), for a new wall on the boundary, and for cutting beams into a shared wall.
     1 month's notice for digging and new boundary walls, 2 months for work to the shared wall.
   - Approved Document H (H4) works on 3 m from a sewer. Wessex Water must agree before building over or near a public sewer,
     and nearly all drains shared with another house are public.
   - Planning Portal: taking out a load-bearing wall needs building control approval and a structural engineer's calculations. */
(function (root) {
  const WIDE_DOORS = 3;   // metres: our own line for a big opening, not a regulation
  const NEXT_DOOR = 3;    // metres: Party Wall Act digging distance
  const m = v => Number(v).toFixed(1) + " m";

  function partyWall(S) {
    const name = "party wall", joined = S.houseType !== "detached";
    const kind = { semi: "semi-detached", terraced: "terraced", detached: "detached" }[S.houseType];
    const may = why => ({ name, title: "Party wall agreement may be needed", why, extra: true });
    const ask = why => ({ name, title: "Check the distance to next door", why, extra: true });
    const rule = "Your neighbour must get notice if we dig within 3 m of their building and deeper than its foundations, or build on the boundary.";
    if (S.project === "loft") return joined && may(`Your house is ${kind}, so new floor beams may sit in the wall you share with next door. Your neighbour needs 2 months' notice.`);
    if (S.project === "garden") return S.gDist === "far" ? ask(`You chose over 2 m from the boundary. ${rule}`) : may(`You chose ${S.gDist === "near" ? "under 1 m" : "1 to 2 m"} from the boundary. ${rule}`);
    if (S.type !== "rear") return may(`Side extensions usually end close to the boundary. ${rule}`);
    // the calculator draws a rear extension centred on the house, so this is the gap to the shared wall line
    if (joined && (S.houseW - S.extW) / 2 <= NEXT_DOOR) return may(`Your house is ${kind}, so the extension is likely within 3 m of next door. ${rule}`);
    return ask(rule);
  }

  function drains(S) {
    const rule = "Wessex Water has to agree before anyone builds over or near a public sewer, and most drains shared with another house are public.";
    if (S.project === "loft") return null;
    if (S.project === "garden") return { name: "drains", title: "Check for drains under the base", why: `Shared drains can run through back gardens. ${rule}`, extra: true };
    return { name: "drainage survey", title: "Drainage survey recommended", why: `It finds any drains under or within 3 m of the new foundations. ${rule}`, extra: true };
  }

  function structure(S, openMax) {
    const sure = [], maybe = [];
    if (S.project === "loft") sure.push("The new floor and roof changes need beams.");
    if (S.project === "ext") {
      if (S.existingOpening === "widen") sure.push(`The ${m(S.openW)} opening into the house needs a steel beam.`);
      if (S.existingOpening === "full") sure.push(`Opening up about ${m(openMax)} of wall needs a steel beam and piers.`);
      if (S.storeys === "2") sure.push("Two storeys put more weight on the foundations.");
      if (S.doorW >= WIDE_DOORS) maybe.push(`The ${m(S.doorW)} garden doors may need a steel beam above them.`);
    }
    if (!sure.length && !maybe.length) return null;
    return { name: "structural engineer", title: `Structural engineer ${sure.length ? "needed" : "may be needed"}`, why: [...sure, ...maybe].join(" ") + " Building control will want the calculations." };
  }

  /* S = the choices; openMax = width of a fully open-plan opening; regs = garden room needs building regulations (both from the pricing rules) */
  function jobChecks(S, openMax, regs) {
    return [
      partyWall(S), drains(S), structure(S, openMax),
      S.project === "garden" && regs && { name: "building regulations", title: "Building regulations approval needed", why: "Because of the size, the distance to the boundary or sleeping in it." },
      S.project !== "loft" && S.ground === "slope" && { name: "ground levels", title: "Level survey may be needed", why: "On a sloping garden the foundations may need steps or a retaining wall.", extra: true },
      S.conservation && { name: "conservation or listed", title: "Check conservation area or listed status", why: "A listed building needs listed building consent as well as any planning permission." }
    ].filter(Boolean);
  }
  /* the line under the list: the engineer and building control are in the estimate, these surveys and agreements are not */
  jobChecks.foot = list => "We confirm these at the site survey." + (list.some(c => c.extra) ? " Any party wall, drainage or level survey costs are not in this estimate." : "");

  if (typeof module !== "undefined" && module.exports) module.exports = jobChecks; else root.jobChecks = jobChecks;
})(typeof self !== "undefined" ? self : this);
