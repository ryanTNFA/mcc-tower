/* MCC tower: every block and every score lives here. Edit freely.
   Audience order (a): Democrats/NGO allies, Republicans/conservatives, OMB/White House, State leadership,
   Appropriators, Partner governments, US business, In-country power brokers. These are the people who
   back or resist a block.
   a: -3..+3 (negative = this audience would push back). want/gate: 0..3. wt: load on staff, time, money.
   rig: -3..+3, what the block does for economic rigor and credibility (the tower's ability to show that
   its money does what it says). Rigor is a property of the instrument, not a group of people.
   spd: effect on speed (+ faster). trust/goal/one: delivery record, moving goalposts, one-sided terms.
   strains: other blocks this one loads. needs: blocks it rests on (strength halves for each one missing);
   nwhy gives the reason for each. Supports (what a block reinforces) are listed together in SUPPORTS below.
   TESTS holds the shocks and the newer demands. All scores are judgment. */
  var AUD = [
    { id: "dem", n: "Democrats and NGO allies", s: "Democrats" }, { id: "gop", n: "Republicans, conservatives", s: "Republicans" },
    { id: "omb", n: "OMB and White House", s: "OMB" }, { id: "state", n: "State leadership", s: "State" },
    { id: "approp", n: "Appropriators", s: "appropriators" },
    { id: "partner", n: "Partner governments", s: "partner governments" }, { id: "biz", n: "US business", s: "US business" },
    { id: "power", n: "In-country power brokers", s: "in-country power brokers" }];
  var CATS = { core: "Core design", mech: "Delivery mechanics", pol: "Political and institutional glue",
    state: "Statecraft and commerce", proc: "Procurement", sel: "Selection", cond: "Conditions",
    evid: "Evidence", scope: "Scope", struct: "Structure", arch: "Architecture after USAID" };
  function b(id, n, s, cat, row, a, rig, want, gate, wt, x, d, basis) {
    x = x || {};
    return { id: id, n: n, s: s, cat: cat, row: row, on: row > 0, a: a, rig: rig, want: want, gate: gate, wt: wt,
      spd: x.spd || 0, trust: x.trust || 0, goal: x.goal || 0, one: x.one || 0, cap: x.cap || 0,
      needs: x.needs || [], nwhy: x.nwhy || {}, strains: x.strains || [], d: d, basis: basis || "Illustrative" };
  }
  function st(t, amt, why) { return { t: t, amt: amt, why: why }; }
  var BLOCKS = [
    // ---- the tower as built (row 1 = base) ----
    b("sel", "Transparent selectivity", "third-party scorecard", "core", 1, [3,3,2,1,2,3,2,1], 2, 1, 3, 2, { trust: 1 },
      "Eligibility keyed to published indicators from outside the US government. Best read as design intent; how tightly it has bound board decisions is less settled.", "Cited"),
    b("own", "Country ownership", "partner proposes and leads", "core", 1, [3,2,1,1,2,3,1,3], 3, 3, 1, 2, { spd: -1, trust: 1 },
      "Partners develop proposals and lead implementation through a local accountable entity.", "Cited"),
    b("diag", "Growth diagnostics", "constraints analysis", "core", 1, [2,2,1,0,1,2,1,1], 3, 1, 2, 2, { spd: -1, trust: 1 },
      "Partners and MCC identify the binding constraints to growth, then choose projects against them.", "Cited"),
    b("err", "Returns hurdle (ERR)", "cost-benefit screen", "core", 1, [2,3,3,1,3,1,1,1], 3, 1, 3, 2, { spd: -1, trust: 1, needs: ["diag"],
        nwhy: { diag: "without the constraints analysis the screen only filters a shopping list" } },
      "Projects must be expected to raise local incomes by more than they cost. The hurdle has not always bound in practice.", "Cited"),
    b("clock", "Hard compact clock", "fixed term", "core", 2, [1,3,3,2,3,1,2,1], 2, 1, 3, 1,
      { spd: 1, trust: 2, needs: ["noyear"], nwhy: { noyear: "a five-year term only holds if the whole compact is paid for at signing" } },
      "Fixed start and end dates. Follow-on money depends on performance.", "Cited"),
    b("eval", "Independent evaluation", "public data", "core", 2, [3,3,3,1,3,1,1,0], 3, 0, 1, 2, { trust: 2 },
      "Most programs independently evaluated, with data and results published.", "Cited"),
    b("grants", "Flexible grants", "untied, not loans", "mech", 2, [2,1,1,3,1,3,3,3], 1, 3, 1, 1,
      { needs: ["err", "tranche"], nwhy: { err: "appropriators accept untied money because projects pass a returns test", tranche: "untied money is safer when it is released against milestones" } },
      "Grant capital that can fund feasibility work, policy reform and public infrastructure.", "Cited"),
    // Appropriations that do not expire at the end of the fiscal year. Dem +2: development money that survives annual
    // fights. GOP +1: steady funding for a model they back. OMB -1: balances sit outside annual control and invite
    // rescission proposals. State +1: money can wait for the right partner. Approp 0: whole compacts get funded at once,
    // but the balances are a tempting offset. Partners +3: the money promised is the money delivered. US business +1:
    // steadier contracts. Power brokers +2: a commitment they can bank on.
    b("noyear", "No-year money", "funds don't expire", "mech", 2, [2,1,-1,1,0,3,1,2], 2, 2, 1, 0,
      { trust: 1, needs: ["stat"], nwhy: { stat: "the money's availability is set in each year's appropriation" },
        strains: [st("stat", 0.5, "unspent balances become a tempting offset in appropriations fights")] },
      "Money appropriated to MCC stays available until spent, so a whole compact can be paid for when it is signed instead of year by year, and no one rushes to spend before a deadline. The same unspent balances make the account a target for rescissions.", "My read"),
    b("tranche", "Tranched disbursement", "conditions precedent", "mech", 3, [2,3,3,2,3,1,1,1], 3, 1, 3, 1,
      { spd: -1, trust: 1, needs: ["clock", "fid"], nwhy: { clock: "milestones only bind inside a fixed term", fid: "the fiscal agent is who actually releases and holds the money" } },
      "Money released against conditions and milestones. It can be suspended.", "My read"),
    b("fid", "Fiduciary controls", "fiscal agent, procurement rules", "mech", 3, [1,3,3,1,3,1,1,0], 1, 0, 3, 2,
      { spd: -1, trust: 2, needs: ["own"], nwhy: { own: "the fiscal agent works around a local accountable entity that the partner sets up and runs" } },
      "A dedicated local entity with a fiscal agent and MCC-set procurement rules.", "My read"),
    b("lean", "Lean staff", "small footprint", "mech", 3, [1,3,3,2,2,1,1,1], 1, 1, 0, 0,
      { needs: ["own"], nwhy: { own: "a small agency is only possible because partners carry implementation" } },
      "A small agency relative to the size of its portfolio.", "My read"),
    b("thr", "Threshold programs", "pre-compact reform", "mech", 3, [3,1,1,2,1,2,1,2], 2, 2, 2, 1, { needs: ["sel"], nwhy: { sel: "the program is defined by the scorecard line" } },
      "Smaller programs for countries near the scorecard line.", "My read"),
    b("inc", "Scorecard incentive", "the 'MCC effect'", "pol", 4, [3,2,1,2,1,2,1,2], 2, 2, 2, 0, { needs: ["sel"], nwhy: { sel: "countries reform to qualify, which needs a published bar" } },
      "Countries reform to qualify. Real but conditional: found in 38% of candidates in one study, working through domestic reformers.", "Cited"),
    b("reg", "Regional compacts", "corridors, power pools", "mech", 4, [2,2,1,3,1,2,3,3], 1, 3, 2, 2,
      { spd: -1, needs: ["own"], nwhy: { own: "several governments have to propose and lead together" } },
      "Authority for cross-border compacts.", "Cited"),
    b("stat", "Bipartisan statute", "2003 Act, appropriations", "pol", 4, [3,2,1,1,3,2,1,2], 2, 2, 0, 0,
      { trust: 1, needs: ["eval"], nwhy: { eval: "bipartisan support rests on public evidence that the money worked" } },
      "Created and sustained across administrations.", "Cited"),
    b("board", "Board and independence", "statutory standing", "pol", 4, [2,2,1,1,2,1,1,1], 2, 1, 2, 1,
      { trust: 1, needs: ["stat"], nwhy: { stat: "its standing comes from the statute" } },
      "An independent agency with a board that includes outside members and decides eligibility.", "My read"),

    // ---- the bench: statecraft and commerce ----
    b("priv", "Private-sector pull", "bankable infrastructure", "state", 0, [1,3,2,3,2,2,3,2], 1, 2, 1, 1, {},
      "Earlier private-sector engagement and life-cycle costing in project design.", "Proposed (CSIS, 2025)"),
    b("dip", "Compact as diplomatic deal", "bilateral leverage", "state", 0, [1,3,1,3,2,2,2,3], 1, 3, 2, 1,
      { goal: 1, strains: [st("board", 0.5, "eligibility starts to track diplomatic priority")] },
      "The government-to-government compact used as a foreign-policy instrument.", "Proposed (CSIS, 2025)"),
    b("dfc", "DFC origination arm", "project prep, de-risking", "state", 0, [1,3,2,3,2,1,3,2], 1, 2, 2, 2,
      { needs: ["grants"], nwhy: { grants: "project preparation is paid for with grant money" }, strains: [st("diag", 0.5, "pipeline follows deal flow more than constraints")] },
      "MCC prepares and de-risks projects for DFC finance.", "Proposed (CSIS, 2025)"),
    b("min", "Critical minerals focus", "supply chains", "state", 0, [2,3,2,3,2,1,3,3], 1, 3, 2, 2,
      { one: 1, strains: [st("diag", 1, "the sector is chosen before the diagnosis"), st("err", 0.5, "strategic value sits outside the returns test")] },
      "Compacts aimed at mining-enabling infrastructure and policy reform.", "Proposed (Atlantic Council, 2025)"),
    b("usroi", "US-return metric", "beside the ERR", "state", 0, [0,3,2,3,1,0,3,0], -1, 0, 1, 1,
      { one: 1, strains: [st("err", 1, "two hurdles, and the second can outvote the first")] },
      "A measure of return to the US (firm access, supply chains, leverage) next to the economic rate of return.", "Proposed (CSIS, 2025)"),
    // Fuse (ch. 6, p. 199): a plan with DFC and EXIM for the investment each road or line is meant to unlock.
    // Dem +1: public works that draw private money. GOP +2: American finance follows. OMB +1: more from each project.
    // State +2: a fuller package to offer. Approp +1: results they can point to. Partners +1: investment after the build.
    // US business +3: a clear path in. Power brokers +1: bigger deals down the line.
    b("fplan", "Investment plan with DFC and EXIM", "what each road or line unlocks", "state", 0, [1,2,1,2,1,1,3,1], 0, 1, 0, 1, {},
      "Each compact road, port or power line comes with a plan, agreed with DFC and EXIM, for the private investment it is meant to unlock. The constraints analysis still chooses the project.", "Proposed (Fuse, 2026)"),
    // ---- procurement ----
    b("buyam", "Strict Buy American", "tied procurement", "proc", 0, [-1,3,1,1,2,-2,3,-1], -2, 0, 0, 1,
      { spd: -1, one: 2, strains: [st("err", 1, "higher costs lower project returns"), st("own", 1, "partner loses say over who builds")] },
      "Procurement restricted to US suppliers.", "Illustrative"),
    b("bonus", "US-firm bid bonus", "scoring preference", "proc", 0, [0,2,1,2,1,-1,3,-1], -1, 0, 0, 1,
      { one: 1, strains: [st("err", 0.5, "price is no longer the deciding factor")] },
      "A scoring bonus for US firms in procurement evaluations.", "Proposed (Atlantic Council, 2025)"),
    b("local", "Local procurement targets", "localization", "proc", 0, [3,-1,-1,0,0,2,-2,3], 0, 2, 0, 1,
      { spd: -1, strains: [st("fid", 1, "targets pull against open competition"), st("err", 0.5, "fewer qualified bidders")] },
      "Targets for the share of spending that goes to local firms.", "Illustrative"),
    b("ban", "Excluded foreign contractors", "named-country ban", "proc", 0, [1,3,1,3,2,-1,2,-1], -1, 0, 1, 1,
      { spd: -1, one: 1, strains: [st("err", 0.5, "fewer bidders, higher prices"), st("own", 0.5, "partner loses a choice")] },
      "Firms from specified countries barred from MCC-funded contracts.", "Illustrative"),
    // ---- selection ----
    b("waiver", "National-security waiver", "on country selection", "sel", 0, [-1,3,1,3,1,1,1,2], -2, 2, 0, 0,
      { goal: 1, strains: [st("sel", 1.5, "the scorecard becomes one input among several"), st("inc", 1, "less reason to reform to qualify")] },
      "Countries that miss the scorecard can be selected for strategic reasons.", "Proposed (CSIS, 2025)"),
    b("disc", "Board discretion on eligibility", "in place of the scorecard", "sel", 0, [-2,2,0,3,0,0,1,2], -2, 2, 0, 0,
      { goal: 1, strains: [st("sel", 3, "the scorecard no longer decides"), st("inc", 2, "nothing published to qualify against"), st("board", 0.5, "each choice becomes a political call")] },
      "The board picks countries directly.", "Proposed (Atlantic Council, 2025)"),
    b("polproj", "Political direction of projects", "from Washington or the capital", "sel", 0, [-1,1,0,3,0,1,2,3], -3, 3, 0, 1,
      { goal: 1, strains: [st("diag", 2, "the project is chosen before the constraint is found"), st("err", 1.5, "the hurdle is applied after the decision"), st("own", 1, "or it is the partner's politics that decide")] },
      "Projects chosen for political or diplomatic reasons, in either country.", "Illustrative"),
    b("earmark", "Congressional sector directives", "earmarks", "sel", 0, [2,1,-1,0,2,-1,0,0], -2, 0, 0, 1,
      { strains: [st("diag", 2, "the sector is set in the appropriation"), st("own", 1.5, "partner priorities come second")] },
      "Appropriations language directing money to named sectors.", "Illustrative"),
    b("income", "Wider income eligibility", "upper-middle-income partners", "sel", 0, [0,2,0,3,1,1,2,2], 0, 2, 1, 2,
      { strains: [st("sel", 0.5, "peer groups get broader")] },
      "Raising the income ceiling so upper-middle-income countries can compete. CGD reports Congress recently authorized this; it is not yet how MCC works.", "Listed by CGD (2026)"),
    // Fuse (ch. 6, p. 198-199): foreign-policy criteria choose among countries that pass, never in place of the scorecard;
    // American returns belong in compact design, not selection.
    // Dem 0: keeps the scorecard, but lets strategy into the choice. GOP +2: US interests count. OMB +1: a clear rule.
    // State +2: strategy has a say. Approp +1: an answer to "what's in it for us". Partners 0: passing still comes first.
    // US business +1: American returns shape designs. Power brokers +1: priority partners get a nudge.
    b("stratpick", "Strategic choice among passers", "a tiebreak, not a waiver", "sel", 0, [0,2,1,2,1,0,1,1], 0, 1, 2, 0,
      { needs: ["sel"], nwhy: { sel: "it only chooses among countries that pass the scorecard" },
        strains: [st("board", 0.25, "selection debates turn to strategy")] },
      "Foreign-policy criteria, such as the board's America First language, help choose among countries that already pass the scorecard, but never replace it. American returns shape how a compact is designed, not who is selected.", "Proposed (Fuse, 2026)"),
    // ---- conditions ----
    b("unrel", "Unrelated diplomatic conditions", "votes, migration, recognition", "cond", 0, [-1,2,0,3,0,-3,0,-2], -2, 0, 2, 1,
      { spd: -1, goal: 3, one: 1, strains: [st("own", 1.5, "the compact stops being the partner's program"), st("tranche", 0.5, "conditions precedent lose their link to the project")] },
      "Compact terms that include asks unrelated to the investment.", "Illustrative"),
    b("offtake", "Mineral rights or offtake", "partner contributes resources", "cond", 0, [-1,3,1,2,1,-2,3,-2], -1, 0, 2, 1,
      { goal: 1, one: 3, strains: [st("own", 1, "the partner pays in sovereign assets")] },
      "The partner commits mineral resources or rights as part of the deal.", "Proposed (Atlantic Council, 2025)"),
    b("cofin", "Partner co-financing", "skin in the game", "cond", 0, [1,2,2,1,2,-1,0,-1], 2, 0, 2, 1, { spd: -1, trust: 1 },
      "The partner government funds a set share of the compact.", "Illustrative"),
    // ---- evidence ----
    b("rct", "Impact evaluation for every project", "RCT mandate", "evid", 0, [2,1,1,0,1,-1,-1,-1], 1, 0, 0, 2,
      { spd: -2, trust: 1, strains: [st("diag", 0.5, "projects get picked for evaluability")] },
      "Every project must carry a randomized or quasi-experimental impact evaluation.", "Illustrative"),
    b("errwaive", "ERR waived for strategic projects", "exception route", "evid", 0, [-1,2,-1,3,-1,1,2,2], -3, 2, 0, 0,
      { spd: 1, strains: [st("err", 2, "the exception becomes the route"), st("eval", 0.5, "less to evaluate against")] },
      "Projects labeled strategic skip the returns test.", "Illustrative"),
    // ---- scope ----
    b("sector", "Sector mandates", "health, education, climate, gender", "scope", 0, [3,-2,-1,0,0,0,0,0], -2, 0, 0, 2,
      { strains: [st("diag", 2, "the answer is fixed before the question"), st("own", 1, "partner priorities come second")] },
      "Required spending shares or screens for named sectors or themes.", "Illustrative"),
    b("safeg", "Expanded safeguards", "environmental and social", "scope", 0, [3,-2,-1,0,0,-1,-2,-1], 0, 0, 1, 2,
      { spd: -2, trust: 1, strains: [st("clock", 0.5, "reviews eat into the term")] },
      "Broader environmental and social review requirements.", "Illustrative"),
    b("brand", "Branding and visibility rules", "credit for the US", "scope", 0, [0,2,1,2,2,-1,0,0], 0, 0, 0, 1,
      { strains: [st("own", 0.5, "the program reads as the donor's")] },
      "Requirements to brand projects and publicize the US role.", "Illustrative"),
    // ---- structure ----
    b("merge", "Merger into DFC", "one agency", "struct", 0, [-2,1,2,1,-1,-2,2,-1], -3, 0, 0, 0,
      { strains: [st("grants", 2, "grant money gets scored against returns"), st("diag", 2, "selection follows private demand"), st("sel", 1.5, "DFC works in every developing country"), st("board", 2, "one board, one mission"), st("stat", 1, "the 2003 bargain is reopened")] },
      "MCC folded into the development finance agency. CGD lists this as the smaller version of its consolidation option.", "Proposed (DFC+ plans, 2025); listed by CGD (2026)"),
    b("bureau", "Direction by a State bureau", "policy control", "struct", 0, [-1,1,1,3,-1,0,0,1], -2, 1, 1, 0,
      { goal: 1, strains: [st("board", 2.5, "decisions move inside the department"), st("sel", 1, "eligibility follows policy"), st("diag", 1, "projects follow policy"), st("eval", 0.5, "less distance from the evaluated")] },
      "Country and project choices directed by a State Department bureau.", "Illustrative"),
    b("cboard", "Common board with DFC", "linked, not merged", "struct", 0, [0,1,1,1,1,0,2,0], 0, 0, 0, 1,
      { strains: [st("board", 1, "attention is shared across two agencies")] },
      "One board governs both agencies, which stay separate.", "Proposed (CGD, 2025)"),
    b("loans", "Loans and guarantees", "beside grants", "struct", 0, [0,1,2,1,1,-1,1,1], 1, 1, 1, 2,
      { strains: [st("grants", 1, "pressure to lend where it could grant"), st("lean", 0.5, "a lending shop needs credit staff")] },
      "Low-interest, long-tenor sovereign loans and loan guarantees for larger projects, mainly for upper-middle-income partners, with grants kept for poorer ones.", "Listed by CGD (2026)"),
    b("third", "Concurrent or third compacts", "repeat partners", "struct", 0, [1,1,-1,3,0,3,2,3], 0, 3, 1, 2,
      { strains: [st("clock", 1, "the end date stops being an end"), st("inc", 0.5, "incumbents crowd out new qualifiers"), st("lean", 0.5, "more compacts per head")] },
      "More than two compacts with the same country, or two at once. CGD notes MCC has been reluctant to do this.", "Proposed (CSIS and Atlantic Council, 2025); listed by CGD (2026)"),
    b("noclock", "No fixed clock", "open-ended programs", "struct", 0, [0,-2,-3,1,-2,2,0,2], -1, 2, 0, 1,
      { spd: -1, strains: [st("clock", 3, "there is no end date"), st("tranche", 1, "deadlines lose force")] },
      "Compacts run until the work is done.", "Illustrative"),
    b("fast", "12-month compact mandate", "speed rule", "struct", 0, [0,3,2,3,2,1,2,2], -2, 2, 0, 1,
      { spd: 3, strains: [st("diag", 1.5, "no time to find the constraint"), st("err", 1, "appraisal gets thinner"), st("own", 1, "the partner cannot keep pace"), st("fid", 0.5, "set-up is rushed")] },
      "Compacts must be signed within a year of selection.", "Illustrative"),
    b("field", "Embassy field teams", "coordinating role", "struct", 0, [0,2,-1,1,0,1,3,1], 0, 1, 1, 2,
      { strains: [st("lean", 1.5, "standing teams in a dozen posts")] },
      "Small MCC teams in embassies that originate deals and coordinate other agencies.", "Illustrative"),
    b("staff", "Larger field staff", "more capacity", "struct", 0, [1,-2,-3,0,-1,1,0,1], 1, 0, 0, 0,
      { spd: 1, cap: 5, strains: [st("lean", 3, "it is no longer a small agency")] },
      "More people, in Washington and in country. Raises what the tower can carry.", "Illustrative"),
    // New appropriated money for compacts. Dem +2: more development money. GOP 0: likes MCC, dislikes new spending.
    // OMB -2: new money. State +2: more to offer partners. Approp 0: more to fund, and to find room for.
    // Partners +3: bigger compacts. US business +2: more contracts. Power brokers +2: bigger deals.
    b("budget", "Bigger compact budget", "new money", "struct", 0, [2,0,-2,2,0,3,2,2], 0, 3, 1, 2,
      { strains: [st("lean", 1, "more money per head")] },
      "More appropriated money for compacts and threshold programs, without an offset. Without more staff, a small agency strains to spend it well.", "Illustrative"),
    // Fuse (By Design, ch. 6, p. 199 and 209): raise the cap on threshold funding and open the program to more of the poorest
    // and most fragile countries, selected on the direction of reform as well as scores.
    // Dem +2: reaches the poorest. GOP 0: reform-minded, but money for countries that have not passed. OMB 0: a bigger
    // capped line. State +3: many more countries to work with. Approp 0: cheap reach, but in fragile places. Partners +2:
    // a way in. US business 0: small programs. Power brokers +2: money with modest asks.
    b("thrx", "Wider threshold program", "poorest and most fragile", "struct", 0, [2,0,0,3,0,2,0,2], 0, 2, 1, 2,
      { needs: ["thr"], nwhy: { thr: "it extends the threshold model" }, strains: [st("sel", 1, "money flows to countries that have not passed"), st("inc", 0.5, "less reason to qualify, though direction of reform still counts")] },
      "Raise the legal cap on threshold funding and open threshold programs to more of the poorest and most fragile countries, chosen on the direction of their reforms as well as their scores.", "Proposed (Fuse, 2026)"),

    // ---- architecture after USAID: blocks drawn from CGD's "Five Options" (Landers, Estes, McGuire, Collinson, Nov 2026) ----
    // Each comment gives the reason for every audience score, in AUD order. Scores are judgment, like every other block.

    // MCC Impact Fund (CGD Option 3).
    // Dem +2: evidence-backed, poverty-focused buys suit NGO allies. GOP +1: results focus, but it is new spending.
    // OMB +2: cost-effectiveness with a hard evidence bar. State +1: money that can move outside compact timelines.
    // Approp +2: a visible line with countable results. Partners +1: useful, but donor-picked from the evidence base.
    // US business 0: small buys, little for US firms. Power brokers 0: too small to matter to elites.
    b("impact", "MCC Impact Fund", "proven, discrete buys", "arch", 0, [2,1,2,1,2,1,0,0], 2, 1, 0, 2,
      { trust: 1, needs: ["eval"], nwhy: { eval: "the evidence bar rests on MCC's evaluation function" },
        strains: [st("lean", 1, "a second line of business for a small staff"), st("own", 0.5, "interventions come from the evidence base, not the partner's priorities")] },
      "An MCC-managed fund for discrete interventions outside compacts, held to a high evidentiary bar.", "Listed by CGD (2026)"),

    // Fold USADF and USTDA into MCC (CGD Option 3).
    // Dem 0: tidier, but USADF's community grants have Democratic champions who fear losing them. GOP +2: fewer agencies.
    // OMB +2: consolidation. State +1: fewer separate players to coordinate. Approp -1: two accounts and their committee
    // champions disappear. Partners +1: one door instead of three. US business +1: USTDA feasibility work helps US
    // exporters, but inside MCC it may tilt to compact pipelines. Power brokers +1: more money through one channel.
    b("absorb", "Absorb USADF and USTDA", "fold in small agencies", "arch", 0, [0,2,2,1,-1,1,1,1], -1, 1, 0, 2,
      { strains: [st("lean", 1, "two more programs, each with its own staff and rules"), st("err", 0.5, "small grants and feasibility studies do not fit a returns test"), st("sel", 0.5, "both work in countries that do not pass the scorecard")] },
      "The US African Development Foundation's small enterprise grants and USTDA's project-preparation grants move into MCC.", "Listed by CGD (2026)"),

    // Protection from rescission (CGD Option 3).
    // Dem +3: shields the account from cuts. GOP 0: MCC's Republican backers like stability, fiscal hawks dislike locked
    // money. OMB -2: removes its rescission and cancellation tool. State 0: no direct effect. Approp -1: limits what they
    // can claw back. Partners +3: a signed compact is funded. US business +1: steadier contracts. Power brokers +2: a
    // commitment they can bank on.
    b("rescis", "Protection from rescission", "money stays once appropriated", "arch", 0, [3,0,-2,0,-1,3,1,2], 0, 2, 1, 0,
      { trust: 2, needs: ["stat"], nwhy: { stat: "the protection has to be written into the statute" } },
      "Statutory protection so that appropriated compact funds and unobligated balances cannot be rescinded midstream.", "Listed by CGD; proposed by Fuse (2026)"),

    // MCC takes over the growth portfolio that moved from USAID to State (CGD Option 3).
    // Dem +1: keeps growth work in a credible agency, though fewer countries qualify. GOP +2: consolidates in an agency
    // they trust. OMB +1: fewer parallel programs. State -1: loses programs and money, keeps a board seat.
    // Approp +1: a known agency to fund. Partners +2: more money through a respected model. US business +2: more
    // infrastructure and reform work. Power brokers +2: bigger, partner-led programs.
    b("growthp", "Take over State's growth work", "grant investment and reform", "arch", 0, [1,2,1,-1,1,2,2,2], 1, 3, 2, 3,
      { needs: ["board"], nwhy: { board: "State steers the work through its board seat, so the board has to function" },
        strains: [st("lean", 1.5, "a much bigger portfolio per head"), st("sel", 1, "many of those programs sit in countries that do not pass the scorecard"), st("clock", 0.5, "running programs do not fit a five-year compact")] },
      "Grant-based public investment and policy reform that moved from USAID to State shift to MCC. State sets direction through its board seat.", "Listed by CGD (2026)"),

    // A Deputy Secretary of State for Foreign Assistance in State's seats on the MCC and DFC boards (CGD Option 1).
    // The Secretary already chairs MCC's board by statute, so this changes who represents State, not whether State is there.
    // Dem +1: development gets a dedicated senior official. GOP +1: a clear line of authority, but a new senior post.
    // OMB +1: one accountable official. State +2: one official who turns up for both boards, though State already holds
    // the chair. Approp +1: one person to call. Partners 0, US business 0, power brokers 0: invisible from outside Washington.
    b("depsec", "Aid deputy in State's board seats", "a dedicated senior official", "arch", 0, [1,1,1,2,1,0,0,0], 0, 0, 1, 0,
      { strains: [st("board", 0.5, "one senior voice can steer the room")] },
      "A new Deputy Secretary of State for Foreign Assistance who represents State on the MCC and DFC boards and is alternate governor at the development banks. The Secretary of State already chairs MCC's board, so this changes who represents State, not whether State has a seat.", "Listed by CGD (2026)"),

    // Co-financing development bank projects (CGD Option 4, paired with Option 3).
    // Dem +2: multilateral and cost-effective. GOP -1: skeptical of multilaterals and of losing the US label.
    // OMB +2: more reach per dollar. State +1: an alliance signal, less US visibility. Approp 0: split.
    // Partners +2: bigger programs on terms they know. US business -1: bank procurement is open to all bidders.
    // Power brokers +2: larger money behind priority projects.
    b("mdbco", "Co-financing with development banks", "compacts beside World Bank projects", "arch", 0, [2,-1,2,1,0,2,-1,2], 1, 2, 1, 1,
      { spd: -1, trust: 1, strains: [st("own", 0.5, "the bank's pipeline sets the agenda"), st("clock", 0.5, "bank timelines do not match the compact term")] },
      "Compact money co-finances World Bank or regional development bank projects in sectors of strong US interest.", "Listed by CGD (2026)"),

    // MCC inside a new consolidated development agency (CGD Option 5).
    // Dem +1: one coherent development voice, though the MCC model may blur. GOP -1: a large new agency looks like USAID
    // again. OMB +1: consolidation, but a costly transition. State -1: a powerful agency outside the department.
    // Approp -1: account and jurisdiction fights. Partners +2: one door with the full toolkit. US business +2: finance
    // and grants in one house. Power brokers +2: bigger, more flexible deals.
    b("newagency", "Part of a new development agency", "JICA or AFD model", "arch", 0, [1,-1,1,-1,-1,2,2,2], -1, 2, 1, 3,
      { spd: -1, cap: 3, strains: [st("board", 2, "MCC's own board is gone"), st("stat", 1.5, "the 2003 Act is replaced"), st("sel", 1, "the scorecard becomes one window among several"), st("lean", 1, "it is part of a large agency")] },
      "MCC folded, with DFC, USADF, USTDA and State's development functions, into one entity offering grants, compacts, loans and guarantees under a cabinet-level head.", "Listed by CGD (2026)"),

    // ---- blocks drawn from Fuse's "By Design" (December 2026), which argues for its own vision ----
    // A companion fund for pivotal partnerships (ch. 6, p. 208-209). Fuse does not say which agency runs it.
    // Dem 0: strategy picks the partners, with a lower governance bar. GOP +2: supply chains and rivals. OMB 0: a new
    // account, but a disciplined method. State +3: a tool for its priority partners. Approp +1: a separate, visible line.
    // Partners +2: compact-scale money. US business +2: supply-chain projects. Power brokers +2: large deals with leaders.
    b("pivot", "Pivotal partnership fund", "MCC's method, strategic picks", "arch", 0, [0,2,0,3,1,2,2,2], 1, 2, 1, 1,
      { needs: ["diag", "err"], nwhy: { diag: "it borrows MCC's published constraints analysis", err: "it borrows MCC's returns test" },
        strains: [st("lean", 0.5, "MCC's economists are asked to help a second fund")] },
      "A separately appropriated fund that applies MCC's method (constraints analysis, returns test, co-financing, benchmarks on both sides, published evaluations) to about five lower-income partners chosen for their place in supply chains, at roughly $100 million a year each. Separate money keeps strategic picks out of MCC's own selection. Fuse does not say which agency would run it.", "Proposed (Fuse, 2026)"),

    // ---- PLACEHOLDER blocks loosely drawn from internal TNFA drafts. Not reviewed or endorsed by TNFA; not TNFA positions. ----
    // Scored by the same rules as every other block, including what each one leans on. Audience reasons in AUD order.

    // Threshold programs at scale as the on-ramp to a compact, read under existing authority to reach near-misses.
    // Dem +2: more reformers in play, diagnosis first. GOP +1: reform before money, but more programs. OMB +1: small
    // tickets (about $35M each), but many of them. State +2: more countries to work with, near-misses included.
    // Approp +1: cheap reach, though they have rescinded MCC money. Partners +3: a visible path in. US business +1:
    // prepared projects for later compacts. Power brokers +1: modest money with reform asks attached.
    b("onramp", "Threshold on-ramp at scale", "diagnose and prepare first", "struct", 0, [2,1,1,2,1,3,1,1], 2, 2, 1, 2,
      { needs: ["thr", "diag"], nwhy: { thr: "it scales the existing threshold authority", diag: "the on-ramp is where the constraints analysis gets done" },
        strains: [st("lean", 1, "dozens more small programs for a small staff"), st("sel", 0.5, "near-misses get money before they pass")] },
      "Many more threshold programs, including for countries one indicator short, doing the diagnosis, reform groundwork and project preparation before the compact clock starts.", "Placeholder, not a TNFA position"),

    // A fast facility that clears specific bottlenecks on deals DFC or private investors would otherwise finance.
    // Dem 0: deal-driven, though aimed at growth. GOP +2: speed and deals. OMB +1: small and quick, but new authority.
    // State +3: a tool for live deals. Approp +1: visible deals, new authority to write. Partners +2: fast money on their
    // projects. US business +3: clears what blocks their investments. Power brokers +2: deals they care about.
    b("txfac", "Agile transaction facility", "$15-40M in 6-9 months", "state", 0, [0,2,1,3,1,2,3,2], 0, 2, 1, 2,
      { spd: 2, strains: [st("diag", 0.5, "a deal's bottleneck is not always the economy's binding constraint"), st("lean", 0.5, "a deal team inside a small agency")] },
      "A new facility, needing legislation, that funds the one reform or piece of infrastructure holding up a deal DFC or private investors would then finance.", "Placeholder, not a TNFA position"),

    // Skin in the game: every partner pays a cash share, and countries that fail on a single hurdle but can pay get in
    // with a 30-50% match held in escrow. A bundle of partner co-financing and co-invested compacts.
    // Dem 0: co-financing is welcome, but the paid route reaches countries that fail on freedom or corruption. GOP +2:
    // partners pay a share. OMB +3: more reach per US dollar. State +3: keeps partners such as Jordan or Thailand in play.
    // Approp +2: a smaller taxpayer share. Partners 0: every partner pays more, but more of them get in. US business +1:
    // bigger projects. Power brokers 0: bigger projects, but their own money is on the line.
    b("coinv", "Skin-in-the-game compacts", "partners pay a share", "cond", 0, [0,2,3,3,2,0,1,0], 2, 1, 2, 2,
      { spd: -1, trust: 1, needs: ["err", "fid"], nwhy: { err: "a match only helps if the project still passes the returns test", fid: "the partner's share moves through the fiscal agent" },
        strains: [st("sel", 1, "countries that fail a hurdle get a compact"), st("inc", 0.5, "a paid route around the scorecard")] },
      "Every compact carries a partner cash share. Countries that miss the scorecard on one condition but have fiscal room can still qualify by putting 30 to 50 percent in cash into escrow. Covers partner co-financing, so adding both double counts it.", "Placeholder, not a TNFA position"),

    // Constraints analysis behind every State country strategy, under a new Economic Growth and Development Act.
    // Dem +1: evidence before money. GOP +1: discipline on spending. OMB +2: a test before money moves. State 0: a
    // new requirement on every strategy, but a basis for them. Approp +1: a reason behind each request. Partners +1:
    // joint diagnoses. US business +1: aimed at what holds investment back. Power brokers -1: favored projects face a test.
    b("egda", "Growth diagnostics across government", "a growth law for State", "evid", 0, [1,1,2,0,1,1,1,-1], 3, 1, 1, 1,
      { needs: ["diag"], nwhy: { diag: "it carries MCC's method to State" },
        strains: [st("lean", 0.5, "MCC economists are asked to help other agencies")] },
      "A new Economic Growth and Development Act that puts a constraints analysis behind every State country strategy and gives private investors one interagency front door.", "Placeholder, not a TNFA position"),

    // DFC reports each year, by country, the constraints most likely to get deals over the line. MCC reads it.
    // Dem +1: aims at what holds growth back. GOP +2: ties aid to private investment, no new agency. OMB +1: costs
    // little. State +1: better information on each country. Approp +1: a visible link between aid and investment.
    // Partners 0: an internal US report. US business +2: their blockers get heard. Power brokers 0: invisible to them.
    b("dfcrep", "DFC constraints report", "what would get deals done", "state", 0, [1,2,1,1,1,0,2,0], 1, 0, 0, 1,
      { strains: [st("diag", 0.25, "a deal's blocker is not always the economy's binding constraint")] },
      "Each year DFC reports, country by country, the constraints most likely to get deals over the line. MCC weighs the report in its constraints analysis. No joint pipeline or forced coordination.", "Placeholder, not a TNFA position")
  ];
  var PRESETS = [
    { id: "built", g: "serious", n: "As built", add: [], drop: [], quip: "The tower as it stands." },
    { id: "basics", g: "serious", n: "Stripped down", add: [], drop: ["thr", "inc", "reg", "grants"], quip: "Just the discipline. Very tidy, and not much anyone abroad is asking for." },
    { id: "skin", g: "serious", n: "Skin in the game", add: ["cofin"], drop: [], quip: "As built, plus a share of the bill from the partner." },
    { id: "statecraft", g: "serious", n: "Statecraft build", add: ["dip", "min", "dfc", "priv", "usroi", "waiver", "third", "ban"], drop: [], quip: "A compact is a deal, so make it a good one for us." },
    { id: "approp", g: "serious", n: "Appropriator's build", add: ["brand", "cofin", "buyam", "earmark"], drop: [], quip: "If we are paying for it, it will say so on the sign." },
    // CGD's options as they touch MCC. Options 2 (a revived USAID) and the lifesaving-aid agency sit outside MCC.
    { id: "cgd3", g: "cgd", n: "Option 3: MCC as the growth agency", add: ["staff", "loans", "income", "third", "impact", "absorb", "growthp", "rescis"], drop: [], quip: "A bigger budget, more tools and more countries, with the compact disciplines kept." },
    { id: "cgd34", g: "cgd", n: "Option 3 plus the banks", add: ["staff", "loans", "income", "third", "impact", "absorb", "growthp", "rescis", "mdbco"], drop: [], quip: "Option 3 with Option 4's bank co-financing added: a stronger MCC with more money through the development banks." },
    { id: "cgd5", g: "cgd", n: "Option 5: one development agency", add: ["newagency", "loans", "income", "absorb", "growthp"], drop: [], quip: "Every tool under one roof. The roof is new." },
    { id: "cgd5s", g: "cgd", n: "Option 5, smaller: merge with DFC", add: ["merge", "loans", "income"], drop: [], quip: "CGD's less ambitious route to one agency." },
    { id: "cgd1", g: "cgd", n: "Option 1: an aid deputy at State", add: ["depsec"], drop: [], quip: "Aid stays at State, and one senior official represents State on both boards." },
    // Fuse's "By Design" (December 2026) as it touches MCC. Fuse argues for this vision. Its other asks (DFC reform, an
    // enabling-functions fund, health compacts, the development banks) sit outside the tower. It leaves the choice between
    // keeping development at State and a separate agency to a 2027 roadmap, and neither option moves MCC.
    { id: "fuse1", g: "fuse", n: "Protect and build on MCC", add: ["budget", "rescis", "thrx", "stratpick", "fplan"], drop: [], quip: "Keep choosing on performance, fund MCC above recent levels, stop rescissions, widen the threshold program and plan follow-on investment with DFC and EXIM." },
    { id: "fuse2", g: "fuse", n: "Plus a pivotal partnership fund", add: ["budget", "rescis", "thrx", "stratpick", "fplan", "pivot"], drop: [], quip: "The same, plus a separate fund that applies MCC's method to a few strategic partners, so strategic picks stay out of MCC's selection." },
    // PLACEHOLDER for a future TNFA package. Not TNFA's approach: assembled from unreviewed internal drafts to test the idea.
    { id: "tnfa", g: "tnfa", n: "Placeholder: a TNFA-style package", ph: true, add: ["egda", "onramp", "coinv", "budget", "staff", "priv", "dfcrep"], drop: [],
      quip: "A placeholder, not a TNFA proposal. TNFA has not reviewed or endorsed any of it." },
    { id: "bagel", g: "fun", n: "Everything bagel", add: "ALL", drop: [], skip: ["merge", "newagency", "bureau", "noclock", "disc"], quip: "Everyone got their topping. Nobody can taste the bagel." },
    { id: "tree", g: "fun", n: "Christmas tree", add: ["earmark", "sector", "safeg", "brand", "buyam", "local", "rct", "bonus", "cofin"], drop: [], quip: "Every office hung an ornament. The branches are starting to bend." },
    { id: "checkbook", g: "fun", n: "Ambassador's checkbook", add: ["waiver", "disc", "polproj", "errwaive", "unrel", "dip", "third", "noclock"], drop: [], quip: "Any country, any project, any time. Just ask the front office." },
    { id: "annex", g: "fun", n: "DFC annex", add: ["merge", "dfc", "loans", "usroi", "priv", "min", "bonus"], drop: [], quip: "It is a bank now. The grants are still here somewhere." },
    { id: "fortress", g: "fun", n: "Paperwork fortress", add: ["rct", "safeg", "cofin", "sector", "local", "brand"], drop: [], quip: "Nothing will go wrong, because nothing will get built." },
    { id: "speedrun", g: "fun", n: "Speed run", add: ["fast", "errwaive", "waiver", "polproj"], drop: ["diag"], quip: "Signed in a year. We will find out what it was for later." }
  ];
  // What a block reinforces. Support works like strain in reverse: it lifts the target's strength.
  // Many proposals help some part of the tower as well as leaning on another; both show on the map.
  var SUPPORTS = {
    priv: [st("err", 0.5, "life-cycle costing and investor input sharpen appraisal")],
    dip: [st("inc", 0.5, "high-level attention raises the prize for reforming")],
    dfc: [st("priv", 0.5, "DFC finance follows the private-sector work")],
    buyam: [st("stat", 0.5, "US jobs give members a reason to fund it")],
    local: [st("own", 0.5, "local firms build capacity that stays")],
    earmark: [st("stat", 0.5, "members who get their sector defend the account")],
    income: [st("inc", 0.5, "more countries have a reason to reform to qualify")],
    cofin: [st("own", 1, "a partner paying a share owns the result")],
    rct: [st("eval", 1, "more and better impact evidence")],
    safeg: [st("fid", 0.5, "reviews catch problems before money moves")],
    brand: [st("stat", 0.5, "visible credit helps the case in Congress")],
    cboard: [st("dfc", 1, "one board lines up the two pipelines")],
    loans: [st("reg", 0.5, "lending can finance bigger cross-border projects")],
    third: [st("own", 0.5, "partners build capacity that carries across compacts")],
    noclock: [st("own", 0.5, "partners set the pace")],
    field: [st("diag", 1, "teams on the ground see which constraints stop deals"), st("dfc", 0.5, "they bring DFC deals that compacts can unlock")],
    staff: [st("fid", 0.5, "more people to oversee procurement and the fiscal agent"), st("own", 0.5, "more help for partners running programs")],
    impact: [st("eval", 0.5, "more interventions get evaluated")],
    absorb: [st("thr", 0.5, "USADF and USTDA bring early-stage tools")],
    rescis: [st("clock", 1, "the term holds when the money holds"), st("stat", 0.5, "unspent balances stop being an offset to fight over")],
    growthp: [st("reg", 1, "more money for corridors and power pools")],
    depsec: [st("stat", 0.5, "a senior champion inside the department")],
    mdbco: [st("err", 0.5, "a second appraisal from the bank")],
    onramp: [st("diag", 1, "the diagnosis is done before the compact clock starts"), st("clock", 0.5, "preparation no longer eats the compact term"), st("inc", 0.5, "more countries see a path to a compact")],
    txfac: [st("dfc", 1, "it clears the bottleneck so DFC can finance"), st("priv", 1, "investors see a faster path")],
    coinv: [st("own", 1, "a partner paying a share owns the result")],
    egda: [st("diag", 0.5, "more analysts and shared data across agencies"), st("dfc", 0.5, "DFC deals start from a shared diagnosis")],
    budget: [st("inc", 1, "a bigger prize, more reason to reform")],
    dfcrep: [st("diag", 0.5, "stalled deals are evidence of what binds")],
    noyear: [st("tranche", 0.5, "money can wait until conditions are met")]
  };
  // Published sources. A block or preset lists the ones it rests on; blocks tagged Illustrative or My read have none.
  var SOURCES = {
    cgd5: { n: "Landers, Estes, McGuire and Collinson, \"Defining the Post-USAID Era: Five Options for What Comes Next,\" CGD (2026)", url: "https://www.cgdev.org/publication/defining-post-usaid-era-five-options-what-comes-next" },
    rw15: { n: "Rose and Wiebe, \"Overview of the Millennium Challenge Corporation,\" CGD (2015)", url: "https://www.cgdev.org/publication/ft/overview-millennium-challenge-corporation" },
    rw10: { n: "Rose and Wiebe, \"Defining the Next Ten Years for the Millennium Challenge Corporation,\" CGD (2015)", url: "https://www.cgdev.org/publication/defining-next-ten-years-millennium-challenge-corporation" },
    bird: { n: "Birdsall, \"MCC Lessons Learned After a Decade and Outlook for the Future,\" CGD (2015)", url: "https://www.cgdev.org/publication/mcc-lessons-learned-after-decade-and-outlook-future" },
    jz: { n: "Johnson and Zajonc, \"Can Foreign Aid Create an Incentive for Good Governance?\" (2006)", url: "https://dash.harvard.edu/server/api/core/bitstreams/4a39e54d-d9bc-4910-99bc-6850e952c45c/content" },
    oig: { n: "USAID Office of Inspector General, study of the MCC incentive effect (2014)", url: "https://oig.usaid.gov/sites/default/files/2018-06/m-000-14-005-s_0.pdf" },
    pd: { n: "Parks and Davis, \"Where has the Millennium Challenge Corporation succeeded and failed to incentivize reform, and why?\" Brookings", url: "https://www.brookings.edu/articles/where-has-the-millennium-challenge-corporation-succeeded-and-failed-to-incentivize-reform-and-why/" },
    csis: { n: "Runde, Crespin and Mazzarella, \"Preserve the Dealmaking Capability of the Millennium Challenge Corporation,\" CSIS (2025)", url: "https://www.csis.org/analysis/preserve-dealmaking-capability-millennium-challenge-corporation" },
    ac: { n: "Hruby, \"The Millennium Challenge Corporation could prove essential in the race for critical minerals,\" Atlantic Council (2025)", url: "https://www.atlanticcouncil.org/in-depth-research-reports/issue-brief/the-millennium-challenge-corporation-could-prove-essential-in-the-race-for-critical-minerals-reform-it-dont-shut-it-down/" },
    lee: { n: "Lee, \"Don't merge DFC and MCC. Here's a better idea,\" CGD (2025)", url: "https://www.cgdev.org/blog/dont-merge-dfc-and-mcc-heres-better-idea" },
    fuse: { n: "Fuse, \"By Design: A Durable U.S. International Development Strategy\" (December 2026)", url: "https://www.fusedev.org/assets/By-Design-Fuse-December-2026.pdf" },
  };
  var BLOCK_SRC = {
    sel: ["rw15", "bird"], own: ["rw15"], diag: ["rw15"], err: ["rw15", "rw10"], clock: ["rw15"], eval: ["rw15"], grants: ["rw15"],
    inc: ["jz", "oig", "pd"], reg: ["rw10"], stat: ["rw15"],
    priv: ["csis"], dip: ["csis"], dfc: ["csis"], min: ["ac"], usroi: ["csis"], bonus: ["ac"], waiver: ["csis"], disc: ["ac"], offtake: ["ac"],
    income: ["cgd5"], merge: ["cgd5", "lee"], cboard: ["lee"], loans: ["cgd5"], third: ["csis", "ac", "cgd5"],
    impact: ["cgd5"], absorb: ["cgd5"], rescis: ["cgd5", "fuse"], growthp: ["cgd5"], depsec: ["cgd5"], mdbco: ["cgd5"], newagency: ["cgd5"],
    thrx: ["fuse"], stratpick: ["fuse"], fplan: ["fuse"], pivot: ["fuse"]
  };
  BLOCKS.forEach(function (x) { x.src = BLOCK_SRC[x.id] || []; x.ph = /^Placeholder/.test(x.basis); });
  PRESETS.forEach(function (p) {
    if (p.src) return;
    p.src = p.g === "cgd" ? ["cgd5"] : p.g === "fuse" ? ["fuse"] : p.id === "statecraft" ? ["csis", "ac"] : [];
  });
  BLOCKS.forEach(function (x) { x.supports = SUPPORTS[x.id] || []; });
  var CHALLENGES = [
    { id: "quiet", n: "The quiet block", d: "Pull one block that causes no headline today, then watch a shock break the tower." },
    { id: "state", n: "Something for State", d: "Raise State's backing clearly while keeping most of the tower's economic rigor." },
    { id: "meet", n: "New jobs, same footing", d: "Meet two demands the tower as built cannot, and still hold all five shocks." },
    { id: "both", n: "Both sides of the aisle", d: "Change the tower so Democrats and Republicans both end up above where they started." },
    { id: "trim", n: "Lean and loved", d: "Pull two blocks and still hold all five shocks." }
  ];
  // Two kinds of test. A shock asks whether the tower stays standing; the tower as built was designed for these.
  // A demand asks whether the tower can do a job people now want from it; the tower as built was not designed for
  // most of these. A demand is met when its best `need` carriers are in the tower and holding.
  var TESTS = [
    { id: "cut", kind: "shock", n: "Budget cut", q: "An appropriations fight puts the account on the table.",
      carriers: ["eval", "err", "fid", "clock", "stat", "lean"], auds: ["approp", "omb"] },
    { id: "admin", kind: "shock", n: "Change of administration", q: "A new team asks why this agency exists.",
      carriers: ["stat", "board", "sel", "eval"], auds: ["dem", "gop"] },
    { id: "flop", kind: "shock", n: "Flagship project flops", q: "A big investment fails to raise incomes.",
      carriers: ["diag", "err", "eval", "own"], auds: ["approp", "rigor"] },
    { id: "scandal", kind: "shock", n: "Scandal in a compact country", q: "Corruption or a coup hits a partner mid-compact.",
      carriers: ["sel", "fid", "tranche", "board"], auds: ["approp", "gop", "dem"] },
    { id: "renege", kind: "shock", n: "Partner reneges", q: "A government walks back its commitments.",
      carriers: ["own", "tranche", "clock", "diag"], auds: ["partner", "power"] },
    { id: "crisis", kind: "demand", job: "get money out fast in a crisis", n: "Money fast in a crisis", q: "A partner is hit by a disaster or a currency crisis and needs help within months.",
      carriers: ["fast", "field", "loans", "growthp", "grants"], need: 2, auds: ["partner"] },
    { id: "rival", kind: "demand", job: "match a rival's offer", n: "Match a rival's offer", q: "Another lender offers the partner a bigger, quicker package.",
      carriers: ["fast", "dip", "dfc", "priv", "loans", "mdbco", "txfac", "pivot"], need: 2, auds: ["power"] },
    { id: "grad", kind: "demand", job: "keep partnering as countries grow richer", n: "Partner as countries grow richer", q: "A country that did well grows past the income line for grant compacts, and both sides want to keep building the partnership.",
      carriers: ["income", "loans", "third", "coinv"], need: 2, auds: ["partner"] },
    { id: "usgain", kind: "demand", job: "show what the US gets", n: "Show what the US gets", q: "A committee wants to see American firms, jobs or supply chains in the results.",
      carriers: ["priv", "dfc", "usroi", "brand", "bonus", "min", "buyam", "fplan", "pivot"], need: 2, auds: ["approp", "gop"] },
    { id: "scale", kind: "demand", job: "do much more", n: "Do much more", q: "The administration asks MCC to reach twice as many countries and people.",
      carriers: ["staff", "budget", "loans", "mdbco", "growthp", "newagency", "income", "third", "onramp", "thrx"], need: 2, auds: ["omb"] }
  ];
  var D = { AUD: AUD, CATS: CATS, BLOCKS: BLOCKS, PRESETS: PRESETS, CHALLENGES: CHALLENGES, TESTS: TESTS, SOURCES: SOURCES, SLACK: 6 };
  export default D;
