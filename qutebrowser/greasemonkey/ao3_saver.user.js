// ==UserScript==
// @name         AO3 Saver
// @namespace    https://ao3saver.com/
// @match        https://archiveofourown.org/works/*
// @run-at       document-idle
// @grant        GM.xmlHttpRequest
// @connect      ao3saver.com
// ==/UserScript==

(() => {
  "use strict";

  const SERVER = "https://ao3saver.com";
  const POLL_DELAY_MS = 1000;
  const POLL_ATTEMPTS = 20;
  const workId = location.pathname.match(/^\/works\/(\d+)(?:\/|$)/)?.[1];

  if (!workId || document.querySelector(
    ".error-404, .error-503, p.caution"
  )) return;

  const stats = document.querySelector("dl.stats");
  if (!stats) return;

  const label = document.createElement("dt");
  label.textContent = "Backup status:";
  const status = document.createElement("dd");
  status.textContent = "Loading...";
  stats.append(label, status);

  const downloadLink = document.querySelector("li.download a[href*='.html?updated_at=']");
  const updated = Number.parseInt(
    downloadLink && new URL(downloadLink.href).searchParams.get("updated_at"), 10
  ) || 0;
  const title = document.querySelector("div.preface.group > h2.title.heading")?.textContent.trim() || document.title;
  const author = document.querySelector("a[rel=author]")?.textContent.trim() || "Anonymous";

  saveWork();

  async function saveWork() {
    try {
      const response = await request("/report_work", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        data: JSON.stringify({
          work_id: workId,
          updated_time: updated,
          reporter: crypto.randomUUID(),
          title,
          author
        })
      });
      if (response.status < 200 || response.status >= 300) {
        return setStatus("❌ Unsuccessful. The AO3 Saver server could not accept this work.");
      }

      let result;
      try {
        result = JSON.parse(response.responseText);
      } catch {
        return setStatus("An unexpected response came from the AO3 Saver server.");
      }

      if (result.status === "already fetched") return setArchived();
      if (result.status !== "queued" || result.job_id == null) {
        return setStatus("An unexpected error occurred while checking the initial status.");
      }
      await pollJob(result.job_id);
    } catch (error) {
      console.error("AO3 Saver request failed:", error);
      setStatus("❌ Unsuccessful. A network error occurred while contacting AO3 Saver.");
    }
  }

  async function pollJob(jobId) {
    for (let attempt = 0; attempt < POLL_ATTEMPTS; attempt++) {
      setStatus("Fetching status...");
      try {
        const response = await request(`/job_status?job_id=${encodeURIComponent(jobId)}`);
        if (response.status < 200 || response.status >= 300) {
          setStatus("There was an error fetching the archive status.");
        } else {
          const jobStatus = JSON.parse(response.responseText).status;
          if (jobStatus === "completed") return setArchived();
          if (jobStatus === "failed") return setStatus("❌ Failed archival!");
          setStatus(jobStatus === "queued"
            ? "⏳ In archival queue"
            : "An unexpected error occurred while checking archive status.");
        }
      } catch (error) {
        console.error("AO3 Saver status request failed:", error);
        setStatus("There was an error fetching the archive status.");
      }
      if (attempt + 1 < POLL_ATTEMPTS) {
        await new Promise(resolve => setTimeout(resolve, POLL_DELAY_MS));
      }
    }
  }

  function request(path, options = {}) {
    return new Promise((resolve, reject) => {
      GM.xmlHttpRequest({
        ...options,
        url: `${SERVER}${path}`,
        timeout: 30000,
        onload: response => {
          if (!response || typeof response.status !== "number") {
            reject(new Error("The userscript request returned no HTTP response"));
          } else {
            resolve(response);
          }
        },
        onerror: reject,
        ontimeout: () => reject(new Error("The userscript request timed out"))
      });
    });
  }

  function setStatus(message) {
    status.textContent = message;
  }

  function setArchived() {
    const link = document.createElement("a");
    link.href = `${SERVER}/works/${workId}`;
    link.textContent = "✅ Archived!";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    status.replaceChildren(link);
  }
})();
