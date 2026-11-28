const GEEHUB_ARTIFACT_KEY = "geehub-artifacts";

window.GEEHUB_ARTIFACTS = {
  read() {
    try {
      const value = JSON.parse(localStorage.getItem(GEEHUB_ARTIFACT_KEY) || "[]");
      return Array.isArray(value) ? value.map(item => ({
        ...item,
        type: item?.type || item?.kind || "TRACE",
        body: item?.body ?? item?.content ?? ""
      })) : [];
    } catch {
      return [];
    }
  },

  emit({id=null, type, title, body, source="GEEHUB", lineage=null, canon="unclassified", dreamable=true, quietness="high", media=null, mediaMime=null, mediaSha256=null, mediaBytes=null}) {
    const mediaPath = typeof media === "string" && !media.startsWith("data:")
      ? media
      : (media && typeof media.path === "string" ? media.path : null);
    const artifact = {
      id: id || ("local-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8)),
      created_at: new Date().toISOString(),
      source, kind: type, type, title, content: body, body,
      lineage, canon, dreamable, quietness,
      media: mediaPath ? {
        path: mediaPath,
        mime: mediaMime || media?.mime || null,
        sha256: mediaSha256 || media?.sha256 || null,
        bytes: mediaBytes || media?.bytes || null
      } : null
    };
    const all = [artifact, ...this.read()].slice(0, 200);
    localStorage.setItem(GEEHUB_ARTIFACT_KEY, JSON.stringify(all));
    return artifact;
  },

  take() {
    const artifacts = this.read();
    const payload = {version: 1, exported_at: new Date().toISOString(), source: "GEEHUB", artifacts};
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "geehub-artifacts-" + new Date().toISOString().slice(0, 10) + ".json";
    link.click();
    URL.revokeObjectURL(url);
    return artifacts.length;
  }
};
