(function () {
  const vscode = acquireVsCodeApi();
  const $ = (id) => document.getElementById(id);
  const fmt = (v, unit) => (v == null || v === "" ? "—" : `${v}${unit || ""}`);

  function post(type, extra) {
    vscode.postMessage(Object.assign({ type }, extra || {}));
  }

  $("btnRefresh").addEventListener("click", () => post("refresh"));
  $("btnReconnect").addEventListener("click", () => post("reconnect"));
  $("btnClearCache").addEventListener("click", () => post("clearCache"));
  $("btnDiag").addEventListener("click", () => post("diagnostics"));
  $("policy").addEventListener("change", (e) => {
    post("setPolicy", { policy: e.target.value });
  });
  $("btnInstall").addEventListener("click", () => {
    const id = $("installModelId").value.trim();
    if (!id) return;
    post("installModel", { modelId: id, confirm: true });
  });
  $("btnLoad").addEventListener("click", () => {
    const id = $("installModelId").value.trim();
    if (!id) return;
    post("loadModel", { modelId: id });
  });
  $("btnImport").addEventListener("click", () => post("importModel"));
  $("btnDelete").addEventListener("click", () => {
    const id = $("deleteModelId").value.trim();
    if (!id) return;
    post("deleteModel", { modelId: id });
  });

  function render(state) {
    const conn = state.connection || "disconnected";
    $("connBadge").textContent = conn;
    $("connBadge").className = "badge " + (conn === "online" ? "online" : "offline");
    $("connDetail").textContent = state.connectionDetail || "";
    $("banner").hidden = !state.banner;
    if (state.banner) {
      $("banner").textContent = state.banner.text || "";
      $("banner").className = "banner " + (state.banner.severity === "error" ? "error" : state.banner.severity === "warning" ? "warn" : "");
    }

    const hw = state.hardware || {};
    $("statRuntime").textContent = fmt(state.runtimeVersion);
    $("statAdapter").textContent = fmt(state.adapter);
    $("statRam").textContent =
      hw.availableRamMb == null && hw.totalRamMb == null
        ? "—"
        : `${fmt(hw.availableRamMb)} / ${fmt(hw.totalRamMb)} MiB`;
    $("statVram").textContent =
      hw.availableVramMb == null && hw.totalVramMb == null
        ? "—"
        : `${fmt(hw.availableVramMb)} / ${fmt(hw.totalVramMb)} MiB`;
    $("statDisk").textContent = hw.diskFreeMb == null ? "—" : `${hw.diskFreeMb} MiB free`;
    $("statPressure").textContent = fmt(hw.pressure);
    $("statLoaded").textContent = (state.loadedModels || []).join(", ") || "—";
    $("statPolicy").textContent = fmt(state.schedulePolicy);
    $("statFallback").textContent =
      state.cloudFallbackAllowed == null ? "—" : state.cloudFallbackAllowed ? "allowed" : "blocked";
    $("statSavings").textContent = state.estimatedSavingsNote || "— (no invented figures)";
    if (state.schedulePolicy) $("policy").value = state.schedulePolicy;

    const tbody = $("recBody");
    tbody.innerHTML = "";
    (state.recommendations || []).forEach((r) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${escapeHtml(r.name || r.modelId)}</td>
        <td class="tier-${escapeHtml(r.tier)}">${escapeHtml(r.tier)}</td>
        <td>${r.expectedRamMb == null ? "—" : r.expectedRamMb + " MiB"}</td>
        <td>${r.expectedDiskMb == null ? "—" : r.expectedDiskMb + " MiB"}</td>
        <td>${r.qualityHint == null ? "—" : r.qualityHint}</td>
        <td>${escapeHtml(r.license || "—")}</td>
        <td>${escapeHtml((r.limitations || []).join(", ") || r.reason || "")}</td>
        <td><button type="button" data-install="${escapeHtml(r.modelId)}" ${r.tier === "unsafe" ? "disabled" : ""}>Install…</button></td>`;
      tbody.appendChild(tr);
    });
    tbody.querySelectorAll("button[data-install]").forEach((btn) => {
      btn.addEventListener("click", () => {
        post("installModel", { modelId: btn.getAttribute("data-install"), confirm: true });
      });
    });

    const ib = $("installedBody");
    ib.innerHTML = "";
    (state.installedModels || []).forEach((m) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${escapeHtml(m.id)}</td><td>${escapeHtml(m.name || "")}</td>`;
      ib.appendChild(tr);
    });
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.addEventListener("message", (ev) => {
    const msg = ev.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "state") render(msg.state || {});
  });

  post("ready");
})();
