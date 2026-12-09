/* Tractus Interest Recommender
   Deterministic, explainable ranking for a personal content feed.
   No passive click/scroll tracking and no network access. Feed adapters supply candidates;
   only explicit feedback updates the preference profile.
*/
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const clean = value => String(value ?? "").trim().toLowerCase();
const words = value => clean(value).split(/[^a-z0-9@#._-]+/).filter(Boolean);
const unique = values => [...new Set((values || []).map(clean).filter(Boolean))];
const asArray = value => Array.isArray(value) ? value : value == null ? [] : [value];
const timestamp = value => {
  const n = typeof value === "number" ? value : Date.parse(value || "");
  return Number.isFinite(n) ? n : 0;
};
const confidenceWeight = value => ({high:1, medium:.75, low:.5}[clean(value)] ?? .65);

function signalTerms(signal) {
  return unique([
    ...asArray(signal.tags), ...asArray(signal.entities), ...asArray(signal.topics),
    ...asArray(signal.terms), ...words(signal.label || signal.signal)
  ]);
}
function candidateTerms(candidate) {
  return unique([
    ...asArray(candidate.tags), ...asArray(candidate.entities), ...asArray(candidate.topics),
    ...asArray(candidate.people), ...asArray(candidate.subjects), ...words(candidate.title)
  ]);
}
function overlap(a, b) {
  if (!a.length || !b.length) return 0;
  const right = new Set(b);
  const hits = a.filter(x => right.has(x)).length;
  return hits / Math.sqrt(a.length * b.length);
}
function scopeMatches(signal, context = {}) {
  const scope = signal.scope;
  if (!scope || scope === "global") return true;
  if (typeof scope === "string") return [context.project, context.world, context.medium, context.topic].filter(Boolean).map(clean).includes(clean(scope));
  return Object.entries(scope).every(([key, value]) => !value || clean(context[key]) === clean(value));
}
function recencyScore(candidate, now, halfLifeDays = 21) {
  const at = timestamp(candidate.publishedAt || candidate.createdAt);
  if (!at) return .45;
  const ageDays = Math.max(0, (now - at) / 86400000);
  return Math.exp(-Math.LN2 * ageDays / halfLifeDays);
}
function priorFeedbackPenalty(candidate, feedback) {
  let adjustment = 0;
  const id = String(candidate.id || "");
  const terms = candidateTerms(candidate);
  for (const item of feedback || []) {
    if (item.candidateId && item.candidateId === id) {
      if (item.action === "dismiss" || item.action === "not_interested") adjustment -= item.action === "dismiss" ? .28 : .5;
      if (item.action === "save" || item.action === "more") adjustment += .12;
    }
    const tags = unique(asArray(item.tags));
    if (tags.length && item.polarity) adjustment += overlap(terms, tags) * (item.polarity === "negative" ? -.22 : .08);
  }
  return clamp(adjustment, -.65, .25);
}
export function scoreContent(candidate, profile = {}, options = {}) {
  const now = options.now ?? Date.now();
  const terms = candidateTerms(candidate);
  const signals = [...(profile.interests || []), ...(profile.positive_signals || [])];
  let preference = 0, matched = [];
  for (const signal of signals) {
    if (!scopeMatches(signal, options.context)) continue;
    const match = overlap(terms, signalTerms(signal));
    if (match <= 0) continue;
    const weight = clamp(Number(signal.weight ?? 1), 0, 2) * confidenceWeight(signal.confidence);
    preference += match * weight;
    matched.push({id:signal.id || signal.label || "interest", match:Number(match.toFixed(3))});
  }
  preference = clamp(preference / 1.5, 0, 1);
  const sourceTerms = unique(asArray(candidate.sourceId).concat(asArray(candidate.sourceName)));
  const sourceAffinity = clamp((profile.sources || []).reduce((best, source) => {
    const hit = overlap(sourceTerms, unique([source.id, source.name, ...asArray(source.aliases)]));
    return Math.max(best, hit * clamp(Number(source.weight ?? .7), 0, 1));
  }, 0), 0, 1);
  const quality = clamp(Number(candidate.quality ?? candidate.editorialQuality ?? .55), 0, 1);
  const freshness = recencyScore(candidate, now, options.halfLifeDays ?? 21);
  const seen = new Set(options.seenIds || []);
  const novelty = seen.has(String(candidate.id)) ? 0 : .85;
  const exploration = matched.length ? .25 : .9;
  const feedback = priorFeedbackPenalty(candidate, options.feedback);
  const score = clamp(
    .44 * preference + .12 * sourceAffinity + .14 * quality +
    .12 * freshness + .08 * novelty + .10 * exploration + feedback,
    0, 1
  );
  return {
    id:String(candidate.id || ""),
    score:Number(score.toFixed(4)),
    matched:matched.sort((a,b)=>b.match-a.match).slice(0,4),
    reasons:[
      ...(matched.length ? ["matches interests: "+matched.slice(0,3).map(x=>x.id).join(", ")] : ["discovery beyond established interests"]),
      ...(sourceAffinity > .2 ? ["from a preferred source"] : []),
      ...(freshness > .7 ? ["recent"] : []),
      ...(quality >= .75 ? ["strong source/content quality"] : [])
    ],
    components:{preference:Number(preference.toFixed(3)),sourceAffinity:Number(sourceAffinity.toFixed(3)),quality:Number(quality.toFixed(3)),freshness:Number(freshness.toFixed(3)),novelty,exploration,feedback:Number(feedback.toFixed(3))}
  };
}
export function rankContent(candidates = [], profile = {}, options = {}) {
  const excluded = new Set([...(options.dismissedIds || []), ...(options.blockedIds || [])].map(String));
  const uniqueCandidates = [...new Map(candidates.filter(x => x && x.id && !excluded.has(String(x.id))).map(x => [String(x.id), x])).values()];
  const ranked = uniqueCandidates.map(candidate => ({candidate, ...scoreContent(candidate, profile, options)}))
    .sort((a,b) => b.score - a.score || String(a.id).localeCompare(String(b.id)));
  const limit = Math.max(1, Math.min(100, Number(options.limit || 24)));
  const output = [];
  const remaining = [...ranked];
  const topicCounts = new Map(), sourceCounts = new Map();
  while (remaining.length && output.length < limit) {
    let bestIndex = 0, bestValue = -Infinity;
    remaining.forEach((item, index) => {
      const topics = unique(asArray(item.candidate.topics).concat(asArray(item.candidate.tags))).slice(0,8);
      const source = clean(item.candidate.sourceId || item.candidate.sourceName || "unknown");
      const repetition = Math.max(...topics.map(t => topicCounts.get(t) || 0), sourceCounts.get(source) || 0, 0);
      const diversityAdjusted = item.score - Math.min(.18, repetition * .045);
      if (diversityAdjusted > bestValue) { bestValue = diversityAdjusted; bestIndex = index; }
    });
    const [chosen] = remaining.splice(bestIndex,1);
    output.push({...chosen, diversityAdjustedScore:Number(bestValue.toFixed(4))});
    for (const topic of unique(asArray(chosen.candidate.topics).concat(asArray(chosen.candidate.tags))).slice(0,8)) topicCounts.set(topic,(topicCounts.get(topic)||0)+1);
    const source=clean(chosen.candidate.sourceId||chosen.candidate.sourceName||"unknown");
    sourceCounts.set(source,(sourceCounts.get(source)||0)+1);
  }
  return output;
}
export function makeFeedback(candidate, action, at = new Date().toISOString()) {
  const allowed = new Set(["save","more","less","dismiss","not_interested","follow_source","open"]);
  if (!candidate?.id || !allowed.has(action)) throw new TypeError("A candidate id and supported explicit action are required.");
  return {
    feedbackId:"interest-"+String(candidate.id).replace(/[^a-z0-9._-]/gi,"-")+"-"+Date.parse(at),
    at, candidateId:String(candidate.id), action,
    tags:unique(asArray(candidate.topics).concat(asArray(candidate.tags))),
    sourceId:candidate.sourceId || null,
    polarity:["less","dismiss","not_interested"].includes(action) ? "negative" : ["save","more","follow_source"].includes(action) ? "positive" : "neutral",
    evidence:"explicit_user_action"
  };
}
export function applyExplicitFeedback(profile = {}, feedback) {
  if (!feedback || feedback.evidence !== "explicit_user_action") return profile;
  const next = structuredClone(profile);
  next.interests = [...(next.interests || [])];
  for (const tag of unique(feedback.tags)) {
    let signal = next.interests.find(x => signalTerms(x).includes(tag) && (!x.scope || x.scope === "global"));
    if (!signal && feedback.polarity === "positive") {
      signal = {id:"learned-"+tag.replace(/[^a-z0-9]+/g,"-"),tags:[tag],weight:.35,confidence:"low",scope:"global",learnedFrom:[]};
      next.interests.push(signal);
    }
    if (signal) {
      const delta = feedback.action === "save" ? .06 : feedback.action === "more" ? .09 :
        feedback.action === "follow_source" ? .05 : feedback.action === "less" ? -.10 :
        feedback.action === "dismiss" ? -.14 : feedback.action === "not_interested" ? -.24 : 0;
      signal.weight = Number(clamp(Number(signal.weight ?? .5) + delta, 0, 2).toFixed(3));
      signal.learnedFrom = [...(signal.learnedFrom || []), feedback.feedbackId].slice(-20);
    }
  }
  if (feedback.sourceId && feedback.action === "follow_source") {
    next.sources = [...(next.sources || [])];
    const source = next.sources.find(x => x.id === feedback.sourceId);
    if (source) source.weight = clamp(Number(source.weight ?? .7) + .08, 0, 1);
    else next.sources.push({id:feedback.sourceId,weight:.65,learnedFrom:[feedback.feedbackId]});
  }
  next.updatedAt = feedback.at;
  return next;
}
