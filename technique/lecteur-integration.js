// Le clip utilise la même horloge que le lecteur qui joue réellement la chanson.
(() => {
    const isSheet = !!document.querySelector(".smf");
    const isPlayer = !!document.getElementById("play");
    if (!isSheet && !isPlayer) return;

    const playerPath = new URL("lecteur.html", document.baseURI).pathname;
    const sheetPath = new URL("fiche-smilodon-v19.html", document.baseURI).pathname;
    const wrapperPath = "/duralasmetiers/embed.html";
    const dock = document.querySelector(".smf-music-dock");
    const ownAudio = isSheet ? dock?.querySelector("audio") : document.getElementById("audio");
    if (!ownAudio) return;

    const scenes = [
        { start: 169.9634, length: 452 / 30, file: "scene-des-chaines.mp4", cue: "2:50",
            label: "Aller au refrain à 2 minutes 50 secondes", title: "Des chaînes ? J’en porte encore !" },
        { start: 191.643, length: 8, file: "scene-avez-vous-fini.mp4", cue: "3:11",
            label: "Aller à la scène à 3 minutes 11 secondes", title: "Avez-vous fini ?" },
    ];
    const fadeIn = 0.18;
    const fadeOut = 0.70;
    const preloadLead = 18;

    const stage = document.createElement("div");
    stage.className = "smf-scene";
    stage.hidden = true;
    stage.setAttribute("aria-hidden", "true");
    const clips = scenes.map(scene => {
        const film = document.createElement("video");
        film.hidden = true;
        film.muted = film.defaultMuted = true;
        film.playsInline = true;
        film.preload = "none";
        film.disablePictureInPicture = true;
        film.disableRemotePlayback = true;
        stage.append(film);
        return { ...scene, film, loaded: false, failed: false, starting: false };
    });

    const css = document.createElement("style");
    css.textContent = `
      .smf-scene[hidden],.smf-scene>video[hidden] {display:none!important}
      .smf-scene {position:absolute;z-index:91;pointer-events:none;box-sizing:border-box;
        width:min(278px,calc(100vw - 28px));height:auto;aspect-ratio:4/3;
        border:1px solid #97714c;background:#110d12;box-shadow:0 6px 25px #0f090c9c;
        opacity:0;overflow:hidden}
      .smf-scene>video {display:block;width:100%;height:100%;object-fit:contain}
      .smf-music-dock:not([hidden]) .smf-scene {top:calc(100% + var(--scene-gap,91px));
        left:calc(50% + var(--scene-x,0px));transform:translateX(-50%)}
      .smf .fg-legend .smf-music-dock:not([hidden]) .smf-music {position:relative}
      .smf-scene-side {position:absolute;inset:0 0 auto;height:0;z-index:89;pointer-events:none}
      .smf-scene-side>.smf-scene {left:var(--side-x,0px);top:var(--side-y,0px);
        width:var(--side-width,0px);visibility:var(--side-visibility,hidden)}
      .player>.smf-scene {top:148px;left:50%;transform:translateX(-50%);
        width:min(278px,calc(100vw - 16px),calc((100dvh - 156px) * 4 / 3))}
      .smf-seek {display:grid;align-content:center;gap:0;box-sizing:border-box;
        width:100%;margin:2px auto 0;padding:0 6px 2px;color:#edce9c;background:#171216ee;
        border:1px solid #80634270;border-radius:8px;
        font:11px/1.1 Georgia,serif;font-variant-numeric:tabular-nums}
      .smf-seek-row {display:flex;align-items:center;justify-content:space-between;gap:2px;white-space:nowrap;line-height:1!important}
      .smf-seek-cues {display:flex;align-items:center;gap:2px}
      .smf-seek input[type="range"] {display:block;--seek-level:0%;margin:0;padding:0;
        appearance:none;-webkit-appearance:none;width:100%;min-width:0;height:19px;
        background:transparent;border:0;cursor:ew-resize;touch-action:pan-y}
      .smf-seek input::-webkit-slider-runnable-track {height:3px;border-radius:3px;
        background:linear-gradient(to right,#dbb77d var(--seek-level),#66434f var(--seek-level))}
      .smf-seek input::-webkit-slider-thumb {appearance:none;-webkit-appearance:none;
        width:9px;height:9px;margin-top:-3px;border:1px solid #edcd96;border-radius:50%;
        background:#e4b571;transform:none}
      .smf-seek input::-moz-range-track {height:3px;border-radius:3px;background:#66434f;}
      .smf-seek input::-moz-range-progress {height:3px;background:#dbb77d;}
      .smf-seek input::-moz-range-thumb {width:8px;height:8px;border:1px solid #edcd96;border-radius:50%;background:#e4b571;}
      .smf-seek .smf-seek-cue {position:static;display:block;width:auto;height:auto;
        min-height:17px;border:none;border-radius:3px;padding:0 2px;background:none;
        color:#edce9c;cursor:pointer;font:inherit;line-height:1}
      .smf-seek .smf-seek-cue:hover,.smf-seek .smf-seek-cue:focus-visible {color:#fff3dc;background:#622e41}
      .smf-seek :is(input,button):focus-visible {outline:1px solid #eed39b;outline-offset:1px}
      .smf .smf-music-dock .smf-music:has(.smf-wheel.is-playing) .smf-music-info,
      .smf .smf-music-dock .smf-music:focus-within .smf-music-info {
        visibility:visible;opacity:1;pointer-events:auto;transform:none}
      .player>.smf-seek {max-width:118px;margin-top:0;}
      .player:has(.smf-seek)>.volume {opacity:1}
      .player:has(.smf-seek) {gap:4px;}
      .player:has(.smf-seek) .wheel {width:66px;height:66px}
      .player:has(.smf-seek)>.volume,.player:has(.smf-seek)>.volume input {height:25px;}
      @media(max-width:100px),(pointer:coarse){
        .player:has(.smf-seek) .wheel {width:54px;height:54px}
        .player>.smf-seek {padding-inline:3px;font-size:10px;}
        .player .smf-seek-cues {gap:0}
        .player .smf-seek .smf-seek-cue {padding-inline:1px}
      }
      @media(hover:none),(pointer:coarse){
        .smf .smf-music-dock .smf-music-info:has(.smf-seek) {flex:0 0 96px}
        .smf-seek input[type="range"] {height:23px}
      }
      @media(max-width:1040px){
        .smf-music-dock:not([hidden]) .smf-scene {top:calc(100% + var(--scene-gap,90px))}
      }
      @media(hover:none),(pointer:coarse){.smf-music-dock:not([hidden]) .smf-scene {top:calc(100% + var(--scene-gap,13px))}}
      .smf .fg-legend .smf-music-dock:not([hidden]) .smf-scene {top:calc(100% + var(--scene-gap,11px))}
    `;
    document.head.append(css);

    function addPlaybackSeek() {
        const container = isSheet ? dock.querySelector(".smf-music-info") : document.querySelector(".player");
        const volume = container?.querySelector(isSheet ? ".smf-volume" : ".volume");
        if (!volume) return;

        const group = document.createElement("div");
        group.className = "smf-seek";
        group.innerHTML = `
          <input type="range" min="0" max="372.288" step="0.1" value="0"
                 aria-label="Position dans le morceau" />
          <div class="smf-seek-row">
            <span class="smf-seek-time" aria-hidden="true">0:00</span>
            <div class="smf-seek-cues"></div>
          </div>`;
        volume.after(group);

        const slider = group.querySelector("input");
        const clock = group.querySelector(".smf-seek-time");
        let previewing = false;
        let pendingSeek = null;
        const duration = () => Number.isFinite(ownAudio.duration) && ownAudio.duration > 0
            ? ownAudio.duration : 372.288;
        const timeLabel = seconds => {
            const total = Math.floor(seconds);
            return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
        };

        function paint(seconds) {
            clock.textContent = timeLabel(seconds);
            slider.setAttribute("aria-valuetext", timeLabel(seconds) + " sur " + timeLabel(duration()));
            slider.style.setProperty("--seek-level", (100 * seconds / duration()) + "%");
        }

        function refresh() {
            if (previewing) return;
            slider.max = String(duration());
            const pos = pendingSeek ?? ownAudio.currentTime;
            slider.value = String(pos);
            paint(pos);
        }

        function seek(seconds) {
            const target = Math.max(0, Math.min(duration(), seconds));
            if (ownAudio.readyState >= 1) {
                pendingSeek = null;
                ownAudio.currentTime = target;
            } else {
                const first = pendingSeek === null;
                pendingSeek = target;
                if (first && ownAudio.preload === "none") {
                    ownAudio.preload = "metadata";
                    if (ownAudio.paused && ownAudio.networkState === HTMLMediaElement.NETWORK_IDLE) ownAudio.load();
                }
            }
            refresh();
        }

        slider.addEventListener("pointerdown", () => { previewing = true; });
        slider.addEventListener("pointerup", () => requestAnimationFrame(() => { previewing = false; refresh(); }));
        slider.addEventListener("pointercancel", () => { previewing = false; refresh(); });
        slider.addEventListener("blur", () => { previewing = false; refresh(); });
        slider.addEventListener("input", () => paint(slider.valueAsNumber));
        slider.addEventListener("change", () => { previewing = false; seek(slider.valueAsNumber); });
        for (const scene of scenes) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "smf-seek-cue";
            button.textContent = scene.cue;
            button.title = "Aller à la scène « " + scene.title + " »";
            button.setAttribute("aria-label", scene.label);
            button.addEventListener("click", () => seek(scene.start));
            group.querySelector(".smf-seek-cues").append(button);
        }
        ownAudio.addEventListener("loadedmetadata", () => {
            if (pendingSeek !== null) seek(pendingSeek);
            refresh();
        });
        for (const type of ["timeupdate", "seeked", "durationchange", "loadeddata", "ended", "error"]) {
            ownAudio.addEventListener(type, refresh);
        }
        refresh();
    }
    addPlaybackSeek();


    let host = window.parent;
    try {
        if (window.frameElement?.id === "embed-frame" && window.parent.location.pathname === wrapperPath) {
            host = window.parent.parent;
        }
    } catch { /* forum hors origine */ }

    let companion;
    if (isSheet) {
        companion = document.createElement("div");
        companion.className = "smf-scene-side";
        dock.after(companion);
    }

    let audio, paired = false, raf = 0, buffering = false;
    const events = ["playing", "play", "pause", "ended", "timeupdate", "seeking", "seeked",
        "ratechange", "waiting", "stalled", "emptied", "loadedmetadata"];

    // Une iframe auto-redimensionnée ne défile pas elle-même. La portion visible
    // du manuscrit nous donne la fenêtre utile même si le forum est d’une autre origine.
    let sideObserver, sideFrame = 0, visibleSlice;
    let largestSlice = 0, sliceWidth = 0;
    const sheet = isSheet ? dock.closest(".smf") : null;
    const clamp = (min, value, max) => Math.min(max, Math.max(min, value));
    function inHost(win) {
        try {
            let x = 0, y = 0;
            while (win !== host) {
                const f = win.frameElement;
                if (!f) return null;
                const r = f.getBoundingClientRect();
                x += r.left + f.clientLeft;
                y += r.top + f.clientTop;
                win = win.parent;
            }
            return { x, y };
        } catch { return null; }
    }

    function positionCompanion() {
        if (!companion || stage.hidden || audio === ownAudio) return;
        const player = audio.ownerDocument.defaultView;
        const playerAudioBox = audio.ownerDocument.querySelector(".player");
        if (!player || !playerAudioBox || !visibleSlice) return;
        const rect = companion.getBoundingClientRect();
        const bounds = sheet.getBoundingClientRect();
        const view = visibleSlice.intersectionRect;
        const origin = inHost(window);
        const remote = inHost(player);
        const group = playerAudioBox.getBoundingClientRect();
        const left = Math.max(0, view.left), right = Math.min(document.documentElement.clientWidth, view.right);
        const top = view.top, bottom = Math.min(bounds.bottom, view.bottom);
        if (!visibleSlice.isIntersecting || bottom <= top || right <= left) {
            stage.style.setProperty("--side-visibility", "hidden");
            return;
        }
        let x, y;
        if (origin && remote) {
            x = remote.x - origin.x + group.left + group.width / 2;
            y = remote.y - origin.y + group.bottom + 5;
        } else {
            // Le lecteur séparé est fixé à mi-hauteur (50vh - 40px), mais reste
            // borné à son bloc. Replacer l’image dans les mêmes limites.
            const sheetWidth = document.documentElement.clientWidth;
            if (sheetWidth !== sliceWidth) { largestSlice = 0; sliceWidth = sheetWidth; }
            largestSlice = Math.max(largestSlice, view.height);
            const playerHeight = player.innerHeight;
            const relativeTop = document.documentElement.getBoundingClientRect().top;
            const stickyTop = Math.max(relativeTop, top + largestSlice / 2 - 40);
            x = sheetWidth - Math.max(0, sheetWidth / 2 - 500) - player.innerWidth / 2;
            y = Math.min(stickyTop, bounds.bottom - playerHeight) + group.bottom + 5;
        }
        // Sur un petit écran ou à la fin de la fiche, réduire l’image plutôt
        // que de recouvrir le lecteur ou d’empiéter sur le message suivant.
        const width = Math.min(278, right - left - 12, (bottom - y - 5) * 4 / 3);
        if (y < top || width < 66) {
            stage.style.setProperty("--side-visibility", "hidden");
            return;
        }
        x = clamp(left + 6 + width / 2, x, right - 6 - width / 2);
        stage.style.setProperty("--side-x", Math.round(x - rect.left - width / 2) + "px");
        stage.style.setProperty("--side-y", Math.round(y - rect.top) + "px");
        stage.style.setProperty("--side-width", Math.floor(width) + "px");
        stage.style.setProperty("--side-visibility", "visible");
    }

    function trackCompanion() {
        if (sideObserver || !companion || !("IntersectionObserver" in window)) return;
        // Rééchantillonner pendant la scène, y compris si elle est en pause.
        // Un seuil ordinaire ne se déclenche pas quand une tranche de hauteur
        // constante se déplace au milieu d’une longue fiche.
        sideObserver = new IntersectionObserver(([entry]) => {
            if (!sideObserver) return;
            visibleSlice = entry;
            positionCompanion();
            sideObserver.unobserve(sheet);
            sideFrame = requestAnimationFrame(() => sideObserver?.observe(sheet));
        });
        sideObserver.observe(sheet);
    }

    function stopCompanion() {
        if (!sideObserver) return;
        sideObserver.disconnect();
        sideObserver = undefined;
        visibleSlice = undefined;
        cancelAnimationFrame(sideFrame);
        stage.style.setProperty("--side-visibility", "hidden");
    }

    function place() {
        const container = isSheet ? (audio === ownAudio ? dock.querySelector(".smf-music") : companion)
            : document.querySelector(".player");
        if (stage.parentNode !== container) container?.append(stage);
        if (isSheet && audio !== ownAudio && !stage.hidden) {
            trackCompanion();
            positionCompanion();
            return;
        }
        stopCompanion();
        if (!isSheet || stage.hidden) return;
        const center = dock.querySelector(".smf-wheel").getBoundingClientRect();
        const group = container.getBoundingClientRect();
        const seekRect = container.querySelector(".smf-seek")?.getBoundingClientRect();
        const gap = seekRect?.height ? Math.max(12, Math.ceil(seekRect.bottom - group.bottom + 14)) : 12;
        stage.style.setProperty("--scene-gap", gap + "px");
        const room = document.documentElement.clientWidth;
        const half = stage.getBoundingClientRect().width / 2;
        const anchored = Math.min(room - 8 - half, Math.max(8 + half, (center.left + center.right) / 2));
        stage.style.setProperty("--scene-x", (anchored - (group.left + group.width / 2)) + "px");
    }

    function onMedia(event) {
        if (event.type === "waiting") buffering = true;
        if (event.type === "playing" || event.type === "seeked") buffering = false;
        update();
    }

    function setSource(next) {
        if (next === audio) return;
        for (const type of events) audio?.removeEventListener(type, onMedia);
        for (const { film } of clips) film.pause();
        audio = next;
        buffering = false;
        for (const type of events) audio.addEventListener(type, onMedia);
        place();
        update();
    }

    function update() {
        cancelAnimationFrame(raf);
        raf = 0;
        if (!audio) return;
        const now = audio.currentTime;
        const running = !audio.paused && !audio.ended && !audio.seeking && !buffering;
        // A small fixed-height forum player cannot contain the image. Its
        // paired sheet presents the scene instead, using this same audio.
        const eligible = isSheet || (!paired && innerWidth >= 200 && innerHeight >= 260);
        const active = eligible && !audio.ended && clips.find(clip => !clip.failed
            && now >= clip.start && now < clip.start + clip.length);
        if (!active && !stage.hidden) { stage.hidden = true; stopCompanion(); }

        for (const clip of clips) {
            const { film } = clip;
            const elapsed = now - clip.start;
            if (eligible && !clip.loaded && !clip.failed && elapsed >= -preloadLead && elapsed < clip.length) {
                clip.loaded = true;
                film.preload = "auto";
                film.src = new URL("assets/clips/" + clip.file, document.baseURI);
            }
            if (clip !== active) {
                film.hidden = true;
                film.pause();
                if (clip.loaded && elapsed < 0 && film.readyState && film.currentTime !== 0 && !film.seeking) {
                    film.currentTime = 0;
                }
                continue;
            }

            stage.style.opacity = String(Math.max(0, Math.min(1, elapsed / fadeIn, (clip.length - elapsed) / fadeOut)));
            if (film.readyState >= 1 && !film.seeking && Math.abs(film.currentTime - elapsed) > (running ? 0.075 : 0.035)) {
                film.currentTime = elapsed;
            }
            if (film.readyState >= 2 && (!film.seeking || !film.hidden)) {
                film.hidden = false;
                if (stage.hidden) {
                    stage.hidden = false;
                    place();
                }
            } else if (film.hidden) {
                stage.hidden = true;
                stopCompanion();
            }
            if (film.readyState >= 1) {
                if (film.playbackRate !== audio.playbackRate) film.playbackRate = audio.playbackRate;
                if (running && film.paused && !clip.starting) {
                    clip.starting = true;
                    film.play().catch(() => {}).finally(() => { clip.starting = false; });
                } else if (!running && (!film.paused || clip.starting)) {
                    film.pause();
                }
            }
        }

        if (running && eligible && clips.some(clip => !clip.failed && now > clip.start - 0.5
            && now < clip.start + clip.length)) raf = requestAnimationFrame(update);
    }

    for (const clip of clips) {
        clip.film.addEventListener("loadeddata", update);
        clip.film.addEventListener("seeked", update);
        clip.film.addEventListener("error", () => { clip.failed = true; update(); });
    }
    window.addEventListener("resize", () => { place(); update(); });
    window.addEventListener("pagehide", stopCompanion);
    document.addEventListener("visibilitychange", () => { place(); update(); });
    document.addEventListener("smf-music-paired", event => {
        paired = event.detail;
        update();
    });
    document.addEventListener("smf-music-source", event => {
        if (!isSheet) return;
        setSource(event.detail || ownAudio);
        place();
        update();
    });
    setSource(ownAudio);

    if (window.parent === window) return;

    function syncPlayers(leaving) {
        let floatingAudio = null;
        const docks = [], players = [];
        for (let i = 0; i < host.frames.length; i++) {
            const frame = host.frames[i];
            if (frame === leaving) continue;

            let doc;
            try {
                doc = frame.document;
            } catch {
                // Les autres cadres du forum peuvent appartenir à un autre site.
                continue;
            }
            if (doc.location.pathname === playerPath && doc.getElementById("play")) {
                floatingAudio ??= doc.getElementById("audio");
                players.push(doc);
            }
            if (doc.location.pathname === wrapperPath) {
                doc = doc.getElementById("embed-frame")?.contentDocument;
            }
            if (doc?.location.pathname === sheetPath) {
                const found = doc.querySelector(".smf-music-dock");
                if (found) docks.push(found);
            }
        }

        for (const found of docks) {
            if (floatingAudio) found.querySelector("audio").pause();
            found.hidden = !!floatingAudio;
            found.ownerDocument.dispatchEvent(new CustomEvent("smf-music-source", { detail: floatingAudio }));
        }
        for (const doc of players) {
            doc.dispatchEvent(new CustomEvent("smf-music-paired", { detail: docks.length > 0 }));
        }
    }

    syncPlayers();
    window.addEventListener("pageshow", () => syncPlayers());
    if (isPlayer) window.addEventListener("pagehide", () => syncPlayers(window));
})();
