(function () {
  const cfg = window.AutoProfiToolkitConfig || {
    restUrl: "/wp-json/autoprofi-toolkit/v1",
    nonce: "",
    onlineDiscount: 5,
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatRub(val) {
    return `${Number(val || 0).toLocaleString("ru-RU")} ₽`;
  }

  // ---- 1. Service Calculator & Online Booking ----
  const calcWrap = document.getElementById("ap-toolkit-calculator");
  const calcForm = document.getElementById("ap-calc-booking-form");

  if (calcWrap && calcForm) {
    const discountPct = Number(calcWrap.getAttribute("data-discount") || cfg.onlineDiscount || 0);

    function recalc() {
      let srvSum = 0;
      let hoursSum = 0;
      calcForm.querySelectorAll('input[name="serviceIds[]"]:checked').forEach((cb) => {
        srvSum += Number(cb.getAttribute("data-price") || 0);
        hoursSum += Number(cb.getAttribute("data-hours") || 0);
      });

      let partsSum = 0;
      calcForm.querySelectorAll('input[name="partIds[]"]:checked').forEach((cb) => {
        partsSum += Number(cb.getAttribute("data-part-price") || 0);
      });

      const subtotal = srvSum + partsSum;
      const discountSum = Math.round(subtotal * (discountPct / 100));
      const total = Math.max(0, subtotal - discountSum);

      const elHours = document.getElementById("ap-calc-hours");
      const elSrv = document.getElementById("ap-calc-services-sum");
      const elPrt = document.getElementById("ap-calc-parts-sum");
      const elDisc = document.getElementById("ap-calc-discount-sum");
      const elTotal = document.getElementById("ap-calc-total-sum");

      if (elHours) elHours.textContent = `${hoursSum.toFixed(1).replace(".", ",")} н/ч`;
      if (elSrv) elSrv.textContent = formatRub(srvSum);
      if (elPrt) elPrt.textContent = formatRub(partsSum);
      if (elDisc) elDisc.textContent = discountSum > 0 ? `-${formatRub(discountSum)}` : "0 ₽";
      if (elTotal) elTotal.textContent = formatRub(total);
    }

    calcForm.addEventListener("change", recalc);
    recalc();

    calcForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errBox = document.getElementById("ap-calc-error");
      const okBox = document.getElementById("ap-calc-success");
      const submitBtn = document.getElementById("ap-calc-submit-btn");
      if (errBox) errBox.hidden = true;
      if (okBox) okBox.hidden = true;

      const serviceIds = Array.from(calcForm.querySelectorAll('input[name="serviceIds[]"]:checked')).map((c) => Number(c.value));
      const partIds = Array.from(calcForm.querySelectorAll('input[name="partIds[]"]:checked')).map((c) => Number(c.value));

      if (!serviceIds.length) {
        if (errBox) {
          errBox.textContent = "Выберите хотя бы одну услугу из списка.";
          errBox.hidden = false;
        }
        return;
      }

      const payload = {
        client: calcForm.querySelector('[name="client"]')?.value || "",
        phone: calcForm.querySelector('[name="phone"]')?.value || "",
        carModel: calcForm.querySelector('[name="carModel"]')?.value || "",
        plate: calcForm.querySelector('[name="plate"]')?.value || "",
        time: calcForm.querySelector('[name="time"]')?.value || "14:30",
        master: calcForm.querySelector('[name="master"]')?.value || "М. Соколов",
        serviceIds,
        partIds,
      };

      if (submitBtn) submitBtn.disabled = true;
      try {
        const res = await fetch(`${cfg.restUrl}/book`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-AutoProfi-Toolkit-Nonce": cfg.nonce || "",
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || "Ошибка оформления записи");
        }
        if (okBox) {
          okBox.innerHTML = `✓ Запись создана! Номер заказа: <b>${escapeHtml(data.orderNumber)}</b> (${escapeHtml(formatRub(data.totalAmount))}).
            <div class="ap-calc-result-links">
              <a href="${escapeHtml(data.trackerUrl)}" class="button button-secondary ap-print-btn">Отследить статус</a>
              <a href="${escapeHtml(data.printUrl)}" target="_blank" class="button button-primary ap-print-btn">Печать ЗН</a>
            </div>`;
          okBox.hidden = false;
        }
        calcForm.reset();
        recalc();
      } catch (err) {
        if (errBox) {
          errBox.textContent = err.message || "Не удалось оформить заявку";
          errBox.hidden = false;
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // ---- 2. Order Status Tracker ----
  const trackerForm = document.getElementById("ap-tracker-form");
  const trackerInput = document.getElementById("ap-tracker-input");
  const trackerResults = document.getElementById("ap-tracker-results");

  async function runTrackSearch(query) {
    if (!trackerResults || !query.trim()) return;
    trackerResults.innerHTML = '<div class="card page-loading">Поиск заказа...</div>';
    try {
      const res = await fetch(`${cfg.restUrl}/track?q=${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      const items = data.results || [];
      if (!items.length) {
        trackerResults.innerHTML = `<div class="card empty-state">По запросу «${escapeHtml(query)}» заказы не найдены.</div>`;
        return;
      }
      const steps = [
        [1, "Принят / Согласование"],
        [2, "В работе"],
        [3, "Ожидает запчасть"],
        [4, "Готов к выдаче"],
      ];
      trackerResults.innerHTML = items
        .map((item) => {
          const stg = Number(item.stage || 1);
          const stepsHtml = steps
            .map(([idx, lbl]) => {
              const cls = idx < stg ? "done" : idx === stg ? "current" : "";
              return `<div class="ap-tracker-step ${cls}"><span class="ap-step-dot">${idx}</span><span>${escapeHtml(lbl)}</span></div>`;
            })
            .join("");
          return `<div class="card ap-tracker-result-card">
            <div class="card-header">
              <div>
                <h2>Заказ <span class="order-number">${escapeHtml(item.orderNumber)}</span> · ${escapeHtml(item.car)}</h2>
                <p>${escapeHtml(item.client)} · ${escapeHtml(item.service)}</p>
              </div>
              <a href="${escapeHtml(item.printUrl)}" target="_blank" class="button button-secondary">Печать ЗН</a>
            </div>
            <div class="ap-tracker-body">
              <div class="ap-tracker-steps">${stepsHtml}</div>
              <div class="ap-tracker-meta">
                <span>Текущий статус: <b>${escapeHtml(item.status)}</b></span>
                <span>Сумма: <b>${escapeHtml(formatRub(item.amount))}</b></span>
                <span>Оплата: <b>${escapeHtml(item.paymentStatus)}</b></span>
              </div>
            </div>
          </div>`;
        })
        .join("");
    } catch (err) {
      trackerResults.innerHTML = `<div class="alert-banner error">Ошибка поиска: ${escapeHtml(err.message)}</div>`;
    }
  }

  if (trackerForm && trackerInput) {
    trackerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      runTrackSearch(trackerInput.value);
    });
    document.querySelectorAll(".ap-tracker-sample").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-sample") || "";
        trackerInput.value = val;
        runTrackSearch(val);
      });
    });
  }
})();
