#!/usr/bin/env python3
"""Discover human muscle/anatomy literature through Europe PMC. Stdlib only."""
import argparse, datetime as dt, json, pathlib, re, sys, time, urllib.error, urllib.parse, urllib.request

API="https://www.ebi.ac.uk/europepmc/webservices/rest/search"
QUERIES={
"whole_body_muscle_and_skeleton":'(TITLE_ABS:"whole body MRI" OR TITLE_ABS:"muscle volume") AND (TITLE_ABS:bone OR TITLE_ABS:skeletal OR TITLE_ABS:"body size")',
"bodybuilding_athlete_morphology":'(TITLE_ABS:bodybuilding OR TITLE_ABS:"physique athlete" OR TITLE_ABS:bodybuilder) AND (TITLE_ABS:anthropometry OR TITLE_ABS:"muscle thickness" OR TITLE_ABS:"muscle mass")',
"regional_hypertrophy":'(TITLE_ABS:"regional hypertrophy" OR TITLE_ABS:"muscle hypertrophy") AND (TITLE_ABS:regional OR TITLE_ABS:site OR TITLE_ABS:architecture)',
"three_dimensional_muscle_architecture":'(TITLE_ABS:"muscle architecture" OR TITLE_ABS:fascicle) AND (TITLE_ABS:"three-dimensional" OR TITLE_ABS:MRI OR TITLE_ABS:ultrasound)',
"muscle_shape_and_morphometry":'(TITLE_ABS:"muscle morphometry" OR TITLE_ABS:"muscle shape" OR TITLE_ABS:"muscle volume") AND (TITLE_ABS:human OR TITLE_ABS:anatomy)',
}
def clean(v): return re.sub(r"\s+"," ",str(v or "")).strip()
def get_json(url, retries=3, opener=None, sleeper=None):
    """Fetch JSON with bounded retries for transient provider/network failures."""
    opener = opener or urllib.request.urlopen
    sleeper = sleeper or time.sleep
    req = urllib.request.Request(url, headers={"User-Agent": "GEEHUB-Anatomy-Research/1.0"})
    retryable = {408, 429, 500, 502, 503, 504}
    for attempt in range(retries + 1):
        try:
            with opener(req, timeout=35) as response:
                return json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as error:
            if error.code not in retryable or attempt >= retries:
                raise
            retry_after = error.headers.get("Retry-After", "")
            try:
                delay = min(30.0, max(0.0, float(retry_after)))
            except (TypeError, ValueError):
                delay = min(8.0, 0.75 * (2 ** attempt))
            sleeper(delay)
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if attempt >= retries:
                raise
            sleeper(min(8.0, 0.75 * (2 ** attempt)))
    raise RuntimeError("Europe PMC request exhausted retries")
def search(query,n):
    params=urllib.parse.urlencode({"query":query,"format":"json","pageSize":n,"resultType":"core","sort":"RELEVANCE"})
    return get_json(API+"?"+params).get("resultList",{}).get("result",[])
def main():
    p=argparse.ArgumentParser()
    p.add_argument("--output-dir",default="research")
    p.add_argument("--page-size",type=int,default=40)
    a=p.parse_args(); out=pathlib.Path(a.output_dir); out.mkdir(parents=True,exist_ok=True)
    records={}; logs=[]
    for topic,query in QUERIES.items():
        try:
            hits=search(query,max(1,min(a.page_size,100)))
            logs.append({"topic":topic,"query":query,"status":"ok","result_count":len(hits)})
            for x in hits:
                doi=clean(x.get("doi")).lower(); pmid=clean(x.get("pmid"))
                key=doi or ("pmid:"+pmid if pmid else clean(x.get("id")))
                if not key: continue
                r=records.setdefault(key,{
                    "doi":doi,"pmid":pmid,"pmcid":clean(x.get("pmcid")),
                    "title":clean(x.get("title")),"authors":clean(x.get("authorString")),
                    "journal":clean(x.get("journalTitle")),"year":clean(x.get("pubYear")),
                    "first_publication_date":clean(x.get("firstPublicationDate")),
                    "abstract":clean(x.get("abstractText")),"cited_by_count":x.get("citedByCount"),
                    "open_access":clean(x.get("isOpenAccess")),"topics":[],
                    "source_url":("https://doi.org/"+doi if doi else "https://pubmed.ncbi.nlm.nih.gov/"+pmid+"/" if pmid else "https://europepmc.org/"),
                })
                if topic not in r["topics"]: r["topics"].append(topic)
        except Exception as e: logs.append({"topic":topic,"query":query,"status":"error","error":str(e)})
        time.sleep(.25)
    ordered=sorted(records.values(),key=lambda r:(-len(r["topics"]),-(int(r["cited_by_count"]) if str(r["cited_by_count"] or "").isdigit() else 0),-(int(r["year"]) if r["year"].isdigit() else 0),r["title"].lower()))
    now=dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat()
    bundle={"schema_version":1,"generated_at_utc":now,"provider":"Europe PMC REST API","provider_url":API,"method":"five topic searches; DOI/PMID deduplication; relevance ordering","limitations":["Discovery is not a systematic review.","Abstracts may be absent or truncated.","Citation counts and indexing can lag publication.","Do not generalize beyond each study's sample and methods.","No measurements are inferred from photographs."],"queries":logs,"record_count":len(ordered),"records":ordered}
    if not ordered:
        print(json.dumps({"generated_at_utc": now, "record_count": 0,
                          "query_errors": sum(q["status"] != "ok" for q in logs),
                          "queries": logs}, indent=2), file=sys.stderr)
        sys.exit("No records retrieved; existing evidence files were left unchanged.")
    (out/"ANATOMY_EVIDENCE.json").write_text(json.dumps(bundle,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
    lines=["# Independently Retrieved Anatomy Evidence","",f"Generated: {now}","","Provider: [Europe PMC REST API]("+API+")","",f"Records discovered: **{len(ordered)}**","","Discovery dossier, not a systematic review. Ranking is not a quality assessment.","","## Search execution",""]
    for q in logs: lines.append(f"- {q['topic']}: {q['status']} ({q.get('result_count',0)} records)")
    lines += ["","## Retrieved studies",""]
    for i,r in enumerate(ordered,1):
        lines += [f"### {i}. {r['title'] or 'Untitled'}","",f"- Authors: {r['authors'] or 'Not supplied'}",f"- Journal/year: {r['journal'] or 'Not supplied'} ({r['year'] or 'unknown'})",f"- DOI/PMID: {r['doi'] or 'none'} / {r['pmid'] or 'none'}",f"- Topics: {', '.join(r['topics'])}",f"- Source: {r['source_url']}","",r["abstract"][:3500] if r["abstract"] else "_No abstract supplied._",""]
    (out/"ANATOMY_EVIDENCE.md").write_text("\n".join(lines).rstrip()+"\n",encoding="utf-8")
    print(json.dumps({"generated_at_utc":now,"record_count":len(ordered),"query_errors":sum(q["status"]!="ok" for q in logs)},indent=2))

if __name__=="__main__": main()
