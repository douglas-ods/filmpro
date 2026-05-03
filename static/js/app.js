/* global document, fetch */

(function () {
  "use strict";

  const form = document.getElementById("search-form");
  const input = document.getElementById("query-input");
  const btn = document.getElementById("search-btn");

  const emptyState = document.getElementById("empty-state");
  const loadingState = document.getElementById("loading-state");
  const errorState = document.getElementById("error-state");
  const errorMsg = document.getElementById("error-message");
  const resultsSection = document.getElementById("results-section");
  const resultsCount = document.getElementById("results-count");
  const cardsGrid = document.getElementById("cards-grid");
  const skeletonGrid = document.getElementById("skeleton-grid");

  // ── Skeleton helpers ──────────────────────────────────────────
  function buildSkeleton(count) {
    skeletonGrid.innerHTML = "";
    for (let i = 0; i < count; i++) {
      skeletonGrid.insertAdjacentHTML(
        "beforeend",
        `<div class="skeleton-card" aria-hidden="true">
           <div class="skeleton-poster"></div>
           <div class="skeleton-body">
             <div class="skeleton-line medium"></div>
             <div class="skeleton-line short"></div>
             <div class="skeleton-line medium"></div>
           </div>
         </div>`
      );
    }
  }

  // ── UI state switcher ─────────────────────────────────────────
  function setState(state) {
    emptyState.hidden = state !== "empty";
    loadingState.classList.toggle("visible", state === "loading");
    loadingState.hidden = state !== "loading";
    errorState.classList.toggle("visible", state === "error");
    errorState.hidden = state !== "error";
    resultsSection.hidden = state !== "results";
  }

  // ── Escape helper (XSS prevention) ───────────────────────────
  function esc(str) {
    if (str == null) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ── Build a single movie card ─────────────────────────────────
  function buildCard(movie) {
    const poster = movie.poster_url
      ? `<img class="boxart-image" src="${esc(movie.poster_url)}" alt="Pôster de ${esc(movie.title)}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=boxart-placeholder>🎬</div>'" />`
      : `<div class="boxart-placeholder" aria-hidden="true">🎬</div>`;

    const genres =
      movie.genres && movie.genres.length
        ? `<div class="genres">${movie.genres
            .slice(0, 3)
            .map((g) => `<span class="genre-tag">${esc(g)}</span>`)
            .join("")}</div>`
        : "";

    const platforms =
      movie.streaming_platforms && movie.streaming_platforms.length
        ? `<div class="streaming-platforms">${movie.streaming_platforms
            .slice(0, 3)
            .map((p) => `<span class="platform-tag">${esc(p)}</span>`)
            .join("")}</div>`
        : "";

    const cast =
      movie.cast && movie.cast.length
        ? `<p class="synopsis" style="margin-top:4px;"><strong style="color:var(--nflx-text)">Elenco:</strong> ${movie.cast
            .map((c) => esc(c.name))
            .join(", ")}</p>`
        : "";

    const warnings =
      movie.content_warnings && movie.content_warnings.length
        ? `<p class="synopsis" style="color:var(--nflx-text-dim);font-size:1.1rem;">⚠ ${movie.content_warnings
            .map(esc)
            .join(", ")}</p>`
        : "";

    const duration = movie.duration_minutes
      ? `${Math.floor(movie.duration_minutes / 60)}h${movie.duration_minutes % 60 > 0 ? ` ${movie.duration_minutes % 60}min` : ""}`
      : "";

    return `
      <article class="title-card" role="listitem" tabindex="0" aria-label="${esc(movie.title)} (${esc(String(movie.release_year))})">
        <div class="boxart-container boxart-size-7x10">
          ${poster}
        </div>
        <div class="info-wrapper">
          <h3 class="title" title="${esc(movie.title)}">${esc(movie.title)}</h3>
          <div class="meta">
            <span>${esc(String(movie.release_year))}</span>
            ${duration ? `<span>${esc(duration)}</span>` : ""}
            <span class="maturity-rating">${esc(movie.age_rating)}</span>
            <span class="imdb-rating">
              <span class="imdb-label">IMDb</span>
              ${esc(movie.imdb_rating.toFixed(1))}
            </span>
          </div>
          ${genres}
          <div class="synopsis-fade-container">
            <p class="synopsis">${esc(movie.synopsis)}</p>
            <p class="synopsis"><strong style="color:var(--nflx-text)">Diretor:</strong> ${esc(movie.director)}</p>
            ${cast}
            ${platforms}
            ${warnings}
          </div>
          <p class="recommendation-reason">${esc(movie.recommendation_reason)}</p>
        </div>
      </article>`;
  }

  // ── Render all cards ──────────────────────────────────────────
  function renderResults(data) {
    cardsGrid.innerHTML = "";
    const movies = data.movies || [];
    movies.forEach((movie) => {
      cardsGrid.insertAdjacentHTML("beforeend", buildCard(movie));
    });
    resultsCount.textContent = `${movies.length} filme${movies.length !== 1 ? "s" : ""}`;
    setState("results");
  }

  // ── Form submit ───────────────────────────────────────────────
  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const query = input.value.trim();
    if (!query) {
      input.focus();
      return;
    }

    btn.disabled = true;
    buildSkeleton(6);
    setState("loading");

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        let detail = `Erro ${response.status}`;
        try {
          const err = await response.json();
          detail = err.detail || detail;
        } catch (_) {}
        throw new Error(detail);
      }

      const data = await response.json();
      renderResults(data);
    } catch (err) {
      errorMsg.textContent = err.message || "Ocorreu um erro inesperado. Tente novamente.";
      setState("error");
    } finally {
      btn.disabled = false;
    }
  });

  // ── Keyboard: Enter on card ───────────────────────────────────
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.classList.contains("title-card")) {
      e.target.classList.toggle("title-card--expanded");
    }
  });

  // ── Initial state ─────────────────────────────────────────────
  setState("empty");
})();
