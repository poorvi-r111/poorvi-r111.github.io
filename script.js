document.addEventListener("DOMContentLoaded", () => {
  // --- 1. Interactive Constellation Network Canvas ---
  const canvas = document.getElementById("hero-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const mouse = { x: null, y: null };

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    const nodeCount = Math.min(48, Math.floor((width * height) / 26000));
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.8
    }));

    function animateCanvas() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(45, 212, 191, 0.35)";
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(45, 212, 191, ${(1 - dist / 130) * 0.14})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        if (mouse.x !== null) {
          const mouseDist = Math.hypot(n.x - mouse.x, n.y - mouse.y);
          if (mouseDist < 160) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - mouseDist / 160) * 0.25})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(animateCanvas);
    }

    animateCanvas();
  }

  // --- 2. Cursor Spotlight Effect on Cards ---
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    });
  });

  // --- 3. Scroll Progress & Active Navbar Highlight ---
  const progressBar = document.getElementById("scroll-progress");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section[id]");

  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${(scrollTop / docHeight) * 100}%`;
    }

    let currentId = "";
    sections.forEach((sec) => {
      if (scrollTop >= sec.offsetTop - 160) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  });

  // --- 4. Scroll-Reveal Animations ---
  const revealElements = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  revealElements.forEach((el) => observer.observe(el));

  // --- 5. Project & Skill Category Filtering ---
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".card[data-category]");
  const skillBadges = document.querySelectorAll("[data-skill]");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter;

      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(/\s+/);
        card.classList.toggle("is-hidden", selected !== "all" && !categories.includes(selected));
      });

      skillBadges.forEach((badge) => {
        badge.classList.toggle("skill-highlight", selected !== "all" && badge.dataset.skill === selected);
      });
    });
  });

  // --- 6. One-Click Copy Email + Toast Notification ---
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2400);
  }

  copyEmailBtn?.addEventListener("click", async () => {
    const email = copyEmailBtn.dataset.email;
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
      const originalText = copyEmailBtn.textContent;
      copyEmailBtn.textContent = "Copied!";
      showToast(`Copied ${email} to clipboard`);
      setTimeout(() => {
        copyEmailBtn.textContent = originalText;
      }, 2000);
    } catch {
      showToast(`Email: ${email}`);
    }
  });

  // --- 7. Modal Controls & Click-Triggered Project Demos ---
  const triggers = document.querySelectorAll(".demo-trigger");
  const backdrops = document.querySelectorAll(".modal-backdrop");
  const closeButtons = document.querySelectorAll(".modal-close");

  function resetSearchDemo() {
    const outputEl = document.getElementById("demo-search-results");
    if (outputEl) {
      outputEl.innerHTML =
        '<span style="color:#94a3b8;">Click "Search" or pick a sample query above to run TF-IDF ranking.</span>';
    }
  }

  function resetPrivacyDemo() {
    const cleanedEl = document.getElementById("demo-cleaned-url");
    const countEl = document.getElementById("demo-stripped-count");
    const pillsEl = document.getElementById("demo-stripped-pills");

    if (cleanedEl) {
      cleanedEl.textContent = 'Waiting for input — click "Sanitize URL" above.';
    }
    if (countEl) countEl.textContent = "0";
    if (pillsEl) {
      pillsEl.innerHTML =
        '<span style="color:#64748b;font-size:0.8rem;">No URL sanitized yet.</span>';
    }
  }

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.modal);
      if (!target) return;

      if (btn.dataset.modal === "search-modal") resetSearchDemo();
      if (btn.dataset.modal === "privacy-modal") resetPrivacyDemo();

      target.classList.add("open");
      target.setAttribute("aria-hidden", "false");
    });
  });

  function closeAllModals() {
    backdrops.forEach((modal) => {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
    });
  }

  closeButtons.forEach((btn) => btn.addEventListener("click", closeAllModals));
  backdrops.forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeAllModals();
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });

  // Demo 1: Mini Search Engine (TF-IDF + Snippet Extraction)
  const CORPUS = {
    "doc1.txt": "Search engines use an inverted index to map words to documents quickly.",
    "doc2.txt": "Java hash maps provide fast lookup times for indexing and caching data.",
    "doc3.txt": "TF-IDF ranks search results by weighing rare words higher than common words.",
    "doc4.txt":
      "Computer networks rely on protocols like TCP and HTTP to transmit packets reliably across routers. DNS translates human-readable domain names into IP addresses before a browser establishes a connection. Latency and packet loss directly affect web application performance and user experience.",
    "doc5.txt":
      "Hash tables achieve constant-time average lookup by mapping keys to bucket indices using a hash function. When two keys hash to the same index, collision resolution strategies like chaining or open addressing keep lookups fast. Inverted indexes use hash maps under the hood to map vocabulary terms to postings lists.",
    "doc6.txt":
      "Digital system design uses hardware description languages like Verilog to model combinational and sequential logic. Flip-flops store state across clock cycles while multiplexers route signals based on control inputs. Synthesis tools compile Verilog modules into gate-level netlists for FPGA deployment."
  };

  const STOPWORDS = new Set([
    "a", "an", "and", "are", "as", "at", "be", "by", "for",
    "from", "has", "he", "in", "is", "it", "its", "of", "on",
    "that", "the", "to", "was", "were", "will", "with", "than"
  ]);

  function tokenize(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .trim()
      .split(/\s+/)
      .filter((w) => w && !STOPWORDS.has(w));
  }

  const invertedIndex = {};
  const totalDocs = Object.keys(CORPUS).length;

  for (const [docName, content] of Object.entries(CORPUS)) {
    for (const token of tokenize(content)) {
      if (!invertedIndex[token]) invertedIndex[token] = {};
      invertedIndex[token][docName] = (invertedIndex[token][docName] || 0) + 1;
    }
  }

  function extractSnippet(content, queryTokens) {
    const sentences = content.split(/(?<=[.!?])\s+/);
    for (const sentence of sentences) {
      const lower = sentence.toLowerCase();
      if (queryTokens.some((t) => lower.includes(t))) {
        return sentence.length > 115 ? sentence.slice(0, 112) + "..." : sentence;
      }
    }
    return sentences[0];
  }

  function runSearchDemo() {
    const queryInput = document.getElementById("demo-search-input");
    const outputEl = document.getElementById("demo-search-results");
    const queryTokens = tokenize(queryInput.value);

    if (queryTokens.length === 0) {
      outputEl.innerHTML =
        '<span style="color:#94a3b8;">Enter at least one non-stopword search term.</span>';
      return;
    }

    const scores = {};
    for (const term of queryTokens) {
      const postings = invertedIndex[term];
      if (!postings) continue;
      const df = Object.keys(postings).length;
      const idf = Math.log(totalDocs / (1 + df)) + 1.0;

      for (const [docName, tf] of Object.entries(postings)) {
        scores[docName] = (scores[docName] || 0) + tf * idf;
      }
    }

    const ranked = Object.entries(scores)
      .map(([docName, score]) => ({
        docName,
        score,
        snippet: extractSnippet(CORPUS[docName], queryTokens)
      }))
      .sort((a, b) => b.score - a.score);

    if (ranked.length === 0) {
      outputEl.innerHTML = '<span style="color:#94a3b8;">No matching documents found.</span>';
      return;
    }

    outputEl.innerHTML = ranked
      .map(
        (res, idx) => `
        <div class="result-item">
          <div class="result-title">${idx + 1}. ${res.docName} (score: ${res.score.toFixed(4)})</div>
          <div class="result-snippet">"${res.snippet}"</div>
        </div>`
      )
      .join("");
  }

  document.getElementById("demo-search-btn")?.addEventListener("click", runSearchDemo);
  document.getElementById("demo-search-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runSearchDemo();
  });
  document.querySelectorAll(".preset-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.getElementById("demo-search-input").value = chip.dataset.query;
      runSearchDemo();
    });
  });
  resetSearchDemo();

  // Demo 2: CleanLink Privacy Guard Simulator
  const TRACKING_PARAMS = [
    "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
    "fbclid", "gclid", "msclkid", "mc_eid", "igshid", "ref", "ref_src"
  ];

  function runPrivacyDemo() {
    const urlInput = document.getElementById("demo-url-input");
    const cleanedEl = document.getElementById("demo-cleaned-url");
    const countEl = document.getElementById("demo-stripped-count");
    const pillsEl = document.getElementById("demo-stripped-pills");

    try {
      const parsed = new URL(urlInput.value.trim());
      const stripped = [];

      for (const param of TRACKING_PARAMS) {
        if (parsed.searchParams.has(param)) {
          stripped.push(param);
          parsed.searchParams.delete(param);
        }
      }

      cleanedEl.textContent = parsed.toString();
      countEl.textContent = stripped.length;
      pillsEl.innerHTML =
        stripped.length > 0
          ? stripped.map((p) => `<span class="tracker-pill">${p}</span>`).join("")
          : '<span style="color:#64748b;font-size:0.8rem;">No tracking parameters detected.</span>';
    } catch {
      cleanedEl.textContent = "Invalid URL — include https://";
      countEl.textContent = "0";
      pillsEl.innerHTML = "";
    }
  }

  document.getElementById("demo-clean-btn")?.addEventListener("click", runPrivacyDemo);
  document.getElementById("demo-url-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runPrivacyDemo();
  });
  document.querySelectorAll(".url-preset-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.getElementById("demo-url-input").value = chip.dataset.url;
      runPrivacyDemo();
    });
  });
  resetPrivacyDemo();
});