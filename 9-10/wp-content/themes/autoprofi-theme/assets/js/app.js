(function () {
  const cfg = window.AutoProfiConfig || { restUrl: "/wp-json/autoprofi/v1", nonce: "", homeUrl: "/" };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatRub(val) {
    return `${Number(val || 0).toLocaleString("ru-RU")} ₽`;
  }

  function statusBadge(label, type) {
    const allowed = ["green", "blue", "orange", "red", "gray"];
    const t = allowed.includes(type) ? type : "blue";
    return `<span class="status status-${t}"><span class="status-dot"></span>${escapeHtml(label)}</span>`;
  }

  async function apiFetch(path, options = {}) {
    const headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
    if (cfg.nonce) {
      headers["X-AutoProfi-Nonce"] = cfg.nonce;
    }
    const res = await fetch(`${cfg.restUrl}${path}`, Object.assign({}, options, { headers }));
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || data.error || `HTTP ${res.status}`);
    }
    return data;
  }

  // ---- Mobile menu & Ctrl+K ----
  const sidebar = document.getElementById("ap-sidebar");
  const overlay = document.getElementById("ap-mobile-overlay");
  const menuBtn = document.getElementById("ap-mobile-menu-btn");

  function setMobileMenu(open) {
    if (!sidebar || !overlay) return;
    sidebar.classList.toggle("open", open);
    overlay.hidden = !open;
  }
  if (menuBtn) menuBtn.addEventListener("click", () => setMobileMenu(true));
  if (overlay) overlay.addEventListener("click", () => setMobileMenu(false));

  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      document.getElementById("ap-quick-search-input")?.focus();
    }
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-overlay:not([hidden])").forEach((m) => (m.hidden = true));
    }
  });

  // ---- Modals ----
  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    const errBox = modal.querySelector(".alert-banner.error");
    if (errBox) {
      errBox.hidden = true;
      errBox.textContent = "";
    }
    modal.hidden = false;
  }

  function closeModal(modal) {
    if (modal) modal.hidden = true;
  }

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.getAttribute("data-open-modal")));
  });

  document.querySelectorAll(".modal-overlay").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal);
    });
    modal.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(modal));
    });
  });

  // ---- Entity Renderers ----
  const carSvg =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 17-2-1v-5l2-1 2-4h10l2 4 2 1v5l-2 1"/><path d="M5 17h14M7 17v2M17 17v2M6 12h.01M18 12h.01M7 10h10"/></svg>';
  const moreSvg =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>';

  const renderers = {
    appointments(items) {
      if (!items.length) return '<tr><td colspan="6" class="empty-state">Записи не найдены</td></tr>';
      return items
        .map(
          (a) => `<tr>
          <td><b>${escapeHtml(a.time)}</b></td>
          <td>${escapeHtml(a.client)}</td>
          <td>${escapeHtml(a.car)}</td>
          <td>${escapeHtml(a.service)}</td>
          <td>${escapeHtml(a.master)}</td>
          <td>${statusBadge(a.status, a.statusType)}</td>
        </tr>`
        )
        .join("");
    },
    orders(data) {
      const items = data.orders || [];
      if (data.tabs) {
        const tabsWrap = document.querySelector("[data-order-tabs]");
        if (tabsWrap) {
          tabsWrap.querySelectorAll("button[data-tab]").forEach((btn) => {
            const match = data.tabs.find((t) => t.label === btn.getAttribute("data-tab"));
            const span = btn.querySelector("span");
            if (match && span) span.textContent = String(match.count);
          });
        }
      }
      const sub = document.querySelector("[data-subtitle]");
      if (sub) sub.textContent = `${items.length} заказов в списке`;
      if (!items.length) return '<tr><td colspan="7" class="empty-state">Заказы не найдены</td></tr>';
      return items
        .map(
          (o) => `<tr>
          <td><b class="order-number">${escapeHtml(o.orderNumber)}</b></td>
          <td>${escapeHtml(o.client)}</td>
          <td>${escapeHtml(o.car)}</td>
          <td>${escapeHtml(o.service)}</td>
          <td>${escapeHtml(formatRub(o.amount))}</td>
          <td>${statusBadge(o.status, o.statusType)}</td>
          <td>${o.printUrl ? `<a href="${escapeHtml(o.printUrl)}" target="_blank" class="button button-secondary ap-print-btn">Печать ЗН</a>` : "—"}</td>
        </tr>`
        )
        .join("");
    },
    clients(data, state) {
      const items = data.clients || [];
      state.pages = data.pages || 1;
      const sub = document.querySelector("[data-subtitle]");
      if (sub) sub.textContent = `${data.total ?? items.length} клиентов в базе`;
      const info = document.querySelector("[data-pagination-info]");
      if (info) info.textContent = `Показано ${items.length} из ${data.total ?? items.length} (стр. ${data.page || 1} из ${state.pages})`;
      const prevBtn = document.querySelector("[data-page-prev]");
      const nextBtn = document.querySelector("[data-page-next]");
      if (prevBtn) prevBtn.disabled = state.page <= 1;
      if (nextBtn) nextBtn.disabled = state.page >= state.pages;
      if (!items.length) return '<tr><td colspan="8" class="empty-state">Клиенты не найдены</td></tr>';
      return items
        .map(
          (c) => {
            const loyaltyLabel = c.loyaltyTier
              ? (c.loyaltyDiscount > 0 ? `${c.loyaltyTier} (-${c.loyaltyDiscount}%)` : c.loyaltyTier)
              : "";
            const loyaltyHtml = loyaltyLabel ? statusBadge(loyaltyLabel, c.loyaltyBadgeType || "gray") : "—";
            return `<tr>
          <td><span class="avatar small">${escapeHtml(c.initials)}</span></td>
          <td><div class="two-line"><b>${escapeHtml(c.name)}</b><span>${escapeHtml(c.subtitle || "Клиент")}</span></div></td>
          <td>${escapeHtml(c.phone)}</td>
          <td>${escapeHtml(c.car || "—")}</td>
          <td>${escapeHtml(c.visitsCount || 1)} визитов</td>
          <td>${loyaltyHtml}</td>
          <td>${escapeHtml(c.lastVisit || "Сегодня")}</td>
          <td>${moreSvg}</td>
        </tr>`;
          }
        )
        .join("");
    },
    vehicles(items) {
      const sub = document.querySelector("[data-subtitle]");
      if (sub) sub.textContent = `${items.length} автомобилей в реестре`;
      if (!items.length) return '<tr><td colspan="6" class="empty-state">Автомобили не найдены</td></tr>';
      return items
        .map(
          (v) => `<tr>
          <td><div class="vehicle-cell"><span class="car-icon">${carSvg}</span><div class="two-line"><b>${escapeHtml(v.model)}</b><span>${escapeHtml(v.details || "—")}</span></div></div></td>
          <td>${escapeHtml(v.plate)}</td>
          <td>${escapeHtml(v.owner)}</td>
          <td>${escapeHtml(v.lastVisit || "Сегодня")}</td>
          <td>${escapeHtml(v.repairsCount || 1)} ремонтов</td>
          <td>${statusBadge(v.status, v.statusType)}</td>
        </tr>`
        )
        .join("");
    },
    services(items) {
      if (!items.length) return '<tr><td colspan="5" class="empty-state">Услуги не найдены</td></tr>';
      return items
        .map(
          (s) => `<tr>
          <td>${escapeHtml(s.name)}</td>
          <td>${escapeHtml(s.category)}</td>
          <td>${escapeHtml(String(Number(s.normHours || 0).toFixed(1)).replace(".", ","))} ч</td>
          <td>${escapeHtml(formatRub(s.price))}</td>
          <td>${statusBadge(s.status, s.statusType)}</td>
        </tr>`
        )
        .join("");
    },
    parts(data) {
      const items = data.parts || [];
      const sub = document.querySelector("[data-subtitle]");
      if (sub) sub.textContent = `${data.totalCount ?? items.length} позиций · ${data.lowStockCount ?? 0} позиций заканчиваются`;
      if (!items.length) return '<tr><td colspan="6" class="empty-state">Запчасти не найдены</td></tr>';
      return items
        .map(
          (p) => `<tr>
          <td>${escapeHtml(p.article)}</td>
          <td>${escapeHtml(p.name)}</td>
          <td>${escapeHtml(p.brand)}</td>
          <td>${escapeHtml(p.quantity)} ${escapeHtml(p.unit || "шт.")}</td>
          <td>${escapeHtml(formatRub(p.price))}</td>
          <td>${statusBadge(p.status, p.statusType)}</td>
        </tr>`
        )
        .join("");
    },
    payments(data) {
      const items = data.payments || [];
      if (data.stats) {
        const s = data.stats;
        const share = s.totalSum > 0 ? Math.round((s.partsCost / s.totalSum) * 100) : 0;
        const elSrv = document.querySelector('[data-stat="servicesCost"]');
        const elPrt = document.querySelector('[data-stat="partsCost"]');
        const elShr = document.querySelector('[data-stat="partsShare"]');
        const elTot = document.querySelector('[data-stat="totalSum"]');
        const elPaid = document.querySelector('[data-stat="paidSum"]');
        if (elSrv) elSrv.textContent = formatRub(s.servicesCost);
        if (elPrt) elPrt.textContent = formatRub(s.partsCost);
        if (elShr) elShr.textContent = `${share}% от оборота`;
        if (elTot) elTot.textContent = formatRub(s.totalSum);
        if (elPaid) elPaid.textContent = `Оплачено ${formatRub(s.paidSum)}`;
      }
      if (!items.length) return '<tr><td colspan="6" class="empty-state">Оплаты не найдены</td></tr>';
      return items
        .map(
          (p) => `<tr>
          <td>${escapeHtml(p.orderNumber)}</td>
          <td>${escapeHtml(p.client)}</td>
          <td>${escapeHtml(formatRub(p.servicesCost))}</td>
          <td>${p.partsCost ? escapeHtml(formatRub(p.partsCost)) : "—"}</td>
          <td><b>${escapeHtml(formatRub(p.total))}</b></td>
          <td>${statusBadge(p.status, p.statusType)}</td>
        </tr>`
        )
        .join("");
    },
  };

  // ---- List Section Controller ----
  const listSection = document.querySelector("[data-list-section]");
  let reloadCurrentList = null;

  if (listSection) {
    const entity = listSection.getAttribute("data-list-section");
    const tbody = listSection.querySelector("[data-table-body]");
    const searchInput = listSection.querySelector("[data-search-input]");
    const filterSelect = listSection.querySelector("[data-filter-select]");
    const tabsWrap = document.querySelector("[data-order-tabs]");
    const state = { search: searchInput ? searchInput.value : "", filter: filterSelect ? filterSelect.value : "", page: 1, pages: 1 };
    let abortCtrl = null;
    let debounceTimer = null;

    async function loadList() {
      if (abortCtrl) abortCtrl.abort();
      abortCtrl = new AbortController();
      const params = new URLSearchParams();
      if (state.search) params.set("search", state.search);
      if (state.filter) {
        if (entity === "services") params.set("category", state.filter);
        else params.set("status", state.filter);
      }
      if (entity === "clients") params.set("page", String(state.page));

      try {
        const data = await apiFetch(`/${entity}?${params.toString()}`, { signal: abortCtrl.signal });
        if (tbody && renderers[entity]) {
          tbody.innerHTML = renderers[entity](data, state);
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(err);
        }
      }
    }

    reloadCurrentList = loadList;

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.search = e.target.value;
        state.page = 1;
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(loadList, 250);
      });
    }

    if (filterSelect) {
      filterSelect.addEventListener("change", (e) => {
        state.filter = e.target.value;
        state.page = 1;
        if (tabsWrap) {
          tabsWrap.querySelectorAll("button[data-tab]").forEach((b) => {
            b.classList.toggle("active", b.getAttribute("data-tab") === state.filter);
          });
        }
        loadList();
      });
    }

    if (tabsWrap) {
      tabsWrap.querySelectorAll("button[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tab = btn.getAttribute("data-tab") || "Все";
          state.filter = tab;
          if (filterSelect) filterSelect.value = tab;
          tabsWrap.querySelectorAll("button[data-tab]").forEach((b) => b.classList.toggle("active", b === btn));
          loadList();
        });
      });
    }

    const prevBtn = document.querySelector("[data-page-prev]");
    const nextBtn = document.querySelector("[data-page-next]");
    if (prevBtn) prevBtn.addEventListener("click", () => { if (state.page > 1) { state.page--; loadList(); } });
    if (nextBtn) nextBtn.addEventListener("click", () => { if (state.page < state.pages) { state.page++; loadList(); } });
  }

  // ---- Modal Form Submit ----
  document.querySelectorAll("form.modal-form[data-entity]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const entity = form.getAttribute("data-entity");
      const errBox = form.querySelector(".alert-banner.error");
      const submitBtn = form.querySelector('button[type="submit"]');
      if (errBox) errBox.hidden = true;
      if (submitBtn) submitBtn.disabled = true;

      const payload = {};
      new FormData(form).forEach((v, k) => {
        payload[k] = v;
      });
      ["amount", "normHours", "price", "quantity", "servicesCost", "partsCost"].forEach((numKey) => {
        if (payload[numKey] !== undefined) payload[numKey] = Number(payload[numKey]);
      });

      try {
        await apiFetch(`/${entity}`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        form.reset();
        closeModal(form.closest(".modal-overlay"));
        if (reloadCurrentList) {
          await reloadCurrentList();
        } else {
          window.location.reload();
        }
      } catch (err) {
        if (errBox) {
          errBox.textContent = err.message || "Ошибка сохранения";
          errBox.hidden = false;
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  });

  // ---- Reports Page ----
  const reportPeriodSelect = document.getElementById("ap-reports-period-select");
  const downloadReportBtn = document.getElementById("ap-download-report");

  if (reportPeriodSelect) {
    reportPeriodSelect.addEventListener("change", async () => {
      const period = reportPeriodSelect.value === "quarter" ? "quarter" : "year";
      try {
        const data = await apiFetch(`/dashboard/reports?period=${period}`);
        const chartCard = document.getElementById("ap-reports-chart");
        if (chartCard) chartCard.setAttribute("data-period", period);
        const label = document.getElementById("ap-reports-period-label");
        if (label) label.textContent = period === "quarter" ? "Последние 3 месяца, тыс. ₽" : "Последние 12 месяцев, тыс. ₽";
        const barsEl = document.getElementById("ap-reports-bars");
        if (barsEl && data.monthlyRevenueBars) {
          barsEl.innerHTML = data.monthlyRevenueBars
            .map(
              (h, i) => `<div class="bar-column">
                <div class="bar" style="height: ${h * 1.65}px"></div>
                <span>${escapeHtml((data.monthLabels || [])[i] || "")}</span>
              </div>`
            )
            .join("");
        }
      } catch (err) {
        console.error(err);
      }
    });
  }

  if (downloadReportBtn) {
    downloadReportBtn.addEventListener("click", () => {
      const chartCard = document.getElementById("ap-reports-chart");
      const period = chartCard?.getAttribute("data-period") || "year";
      const cols = Array.from(document.querySelectorAll("#ap-reports-bars .bar-column"));
      const rows = ["Месяц,Выручка (тыс. руб)"];
      cols.forEach((col) => {
        const month = col.querySelector("span")?.textContent || "";
        const barH = parseFloat(col.querySelector(".bar")?.style.height || "0") / 1.65;
        rows.push(`"${month.replace(/"/g, '""')}",${Math.round(barH * 10)}`);
      });
      const csv = "data:text/csv;charset=utf-8,\uFEFF" + rows.join("\n");
      const link = document.createElement("a");
      link.setAttribute("href", encodeURI(csv));
      link.setAttribute("download", `autoprofi_report_${period}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }

  // ---- Settings Page ----
  const saveSettingsBtn = document.getElementById("ap-save-settings-btn");
  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener("click", async () => {
      const formWrap = document.getElementById("ap-settings-form");
      const okBox = document.getElementById("ap-settings-success");
      const errBox = document.getElementById("ap-settings-error");
      if (okBox) okBox.hidden = true;
      if (errBox) errBox.hidden = true;

      const payload = {};
      formWrap?.querySelectorAll("input[name]").forEach((inp) => {
        payload[inp.name] = inp.value;
      });

      try {
        await apiFetch("/settings", { method: "PUT", body: JSON.stringify(payload) });
        if (okBox) {
          okBox.textContent = "✓ Настройки успешно сохранены!";
          okBox.hidden = false;
          setTimeout(() => (okBox.hidden = true), 3000);
        }
      } catch (err) {
        if (errBox) {
          errBox.textContent = err.message || "Ошибка сохранения настроек";
          errBox.hidden = false;
        }
      }
    });
  }
})();
