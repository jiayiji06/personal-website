const story = document.querySelector(".story");
const timeline = document.querySelector(".timeline-film");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

if (story || timeline) {
  const opening = document.querySelector(".story-intro");
  const scenes = [...document.querySelectorAll(".story-scene")];
  const chapters = [...document.querySelectorAll(".timeline-chapter")];
  const chapterTrack = document.querySelector(".timeline-chapters");
  const eraLabels = [...document.querySelectorAll(".timeline-aside [data-era]")];
  const roleHomes = chapters.flatMap((chapter) =>
    [...chapter.querySelectorAll(".chapter-role")].map((role) => {
      const home = document.createComment("timeline role");
      role.before(home);
      return {role, home, date: role.querySelector("time").dateTime};
    })
  );
  const compactTimeline = document.createElement("ol");
  compactTimeline.className = "compact-timeline";
  compactTimeline.setAttribute("aria-label", "Roles in reverse chronological order");

  function setTimelineAssembly(assembled) {
    if (!timeline || timeline.hasAttribute("data-assembled") === assembled) return;
    timeline.toggleAttribute("data-assembled", assembled);
    if (assembled) {
      const rows = [...roleHomes].sort((a, b) => b.date.localeCompare(a.date));
      for (const {role} of rows) {
        const row = document.createElement("li");
        row.append(role);
        compactTimeline.append(row);
      }
      chapterTrack.append(compactTimeline);
    } else {
      for (const {role, home} of roleHomes) home.after(role);
      compactTimeline.replaceChildren();
      compactTimeline.remove();
    }
  }

  let frameRequest = 0;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function ease(value) {
    const progress = clamp(value, 0, 1);
    return progress * progress * (3 - 2 * progress);
  }

  function render() {
    frameRequest = 0;
    const viewport = window.innerHeight;
    if (reducedMotion.matches) {
      story?.removeAttribute("data-motion");
      opening?.removeAttribute("style");
      scenes.forEach((scene) => scene.removeAttribute("style"));
      timeline?.removeAttribute("data-animated");
      setTimelineAssembly(false);
      chapters.forEach((chapter) => chapter.removeAttribute("style"));
      return;
    }

    if (opening) {
      story.setAttribute("data-motion", "");
      const intro = opening.getBoundingClientRect();
      const exit = ease(-intro.top / (viewport * 0.68));
      opening.style.setProperty("--intro-y", `${-exit * 76}px`);
      opening.style.setProperty("--intro-opacity", 1 - exit * 0.83);
      opening.style.setProperty("--preview-y", `${exit * 52}px`);
      opening.style.setProperty("--preview-zoom", 1 + 0.08 * exit);
      opening.style.setProperty("--room", 0.68 + 0.32 * exit);
      opening.style.setProperty("--preview-opacity", 0.84 - exit * 0.78);

      const sceneBounds = scenes.map((scene) => scene.getBoundingClientRect());
      scenes.forEach((scene, index) => {
        const bounds = sceneBounds[index];
        const arrival = ease((viewport * 0.82 - bounds.top) / (viewport * 0.74));
        const hold = Math.max(bounds.height - viewport * 0.78, 1);
        const advance = ease((viewport * 0.16 - bounds.top) / hold);
        const cut = ease((advance - 0.24) / 0.62);
        scene.style.setProperty("--copy-opacity", 0.35 + arrival * 0.65);
        scene.style.setProperty("--copy-y", `${(1 - arrival) * 48}px`);
        if (scene.classList.contains("scene-helical")) {
          scene.style.setProperty("--model-reveal", `${arrival * 108}%`);
        }
        scene.style.setProperty("--photo-y", `${(advance - 0.5) * 18}px`);
        const openingProgress = 0.72 * arrival + 0.28 * advance;
        scene.style.setProperty("--room", openingProgress);
        scene.style.setProperty("--photo-scale", 1.035 + 0.085 * openingProgress);
        scene.style.setProperty("--turbine-zoom", 0.935 + 0.065 * openingProgress);
        scene.style.setProperty("--wipe", `${cut * 120}%`);
        scene.style.setProperty("--turbine-cut", ease((cut - 0.32) / 0.68));
      });
    }
    if (timeline) {
      timeline.setAttribute("data-animated", "");
      if (!timeline.hasAttribute("data-assembled")) {
        const first = chapters[0].getBoundingClientRect();
        const last = chapters.at(-1).getBoundingClientRect();
        chapterTrack.style.setProperty("--story-length", `${last.bottom - first.top}px`);
      }
      const storyLength = parseFloat(chapterTrack.style.getPropertyValue("--story-length"));
      const storyEnd = chapterTrack.getBoundingClientRect().top + storyLength;
      const assembled = storyEnd <= viewport * 0.27;
      setTimelineAssembly(assembled);
      if (assembled) return;

      const focusLine = viewport * 0.49;
      timeline.style.setProperty("--spine-progress", clamp(1 - (storyEnd - focusLine) / storyLength, 0, 1));
      const positions = chapters.map((chapter) => chapter.getBoundingClientRect());
      let activeIndex = 0;
      positions.forEach(({top, height}, index) => {
        if (top <= focusLine) activeIndex = index;
        const entry = ease((viewport * 0.74 - top) / (viewport * 0.39));
        const exit = ease((viewport * 0.58 - top - height) / (viewport * 0.38));
        const chapter = chapters[index];
        chapter.style.setProperty("--chapter-opacity", 0.055 + 0.945 * entry * (1 - exit));
        chapter.style.setProperty("--chapter-shift", `${(1 - entry) * 36 - exit * 30}px`);
        chapter.style.setProperty("--branch-progress", entry);
        chapter.style.setProperty("--branch-offset", `${(1 - entry) * 1.4}rem`);
      });
      const activeSchool = chapters[activeIndex].dataset.school;
      eraLabels.forEach((label) => label.toggleAttribute("data-active", label.dataset.era === activeSchool));
    }
  }

  function scheduleRender() {
    if (!frameRequest) frameRequest = requestAnimationFrame(render);
  }

  addEventListener("scroll", scheduleRender, { passive: true });
  addEventListener("resize", () => {
    setTimelineAssembly(false);
    scheduleRender();
  });
  reducedMotion.addEventListener("change", scheduleRender);
  scheduleRender();
}

const projectFilters = document.querySelector('.project-filters');
if (projectFilters) {
  const options = projectFilters.querySelectorAll('button');
  const projects = document.querySelectorAll('.project-cards > li');
  projectFilters.hidden = false;
  projectFilters.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const field = button.textContent;
    options.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    projects.forEach(project => {
      project.hidden = field !== 'All' && project.dataset.field !== field;
    });
  });
}

const moreNav = document.querySelector('.more-nav');
if (moreNav) {
  document.addEventListener('click', event => {
    if (!moreNav.contains(event.target)) moreNav.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && moreNav.open) {
      moreNav.open = false;
      moreNav.querySelector('summary').focus();
    }
  });
}
