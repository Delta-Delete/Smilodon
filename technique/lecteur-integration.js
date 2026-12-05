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

    const clipStart = 191.643;
    const clipLength = 8;
    const fadeIn = 0.18;
    const fadeOut = 0.70;
    const preloadLead = 18;

    const stage = document.createElement("div");
    stage.className = "smf-scene";
    stage.hidden = true;
    stage.setAttribute("aria-hidden", "true");
    const film = document.createElement("video");
    film.muted = film.defaultMuted = true;
    film.playsInline = true;
    film.preload = "none";
    film.disablePictureInPicture = true;
    film.disableRemotePlayback = true;
    stage.append(film);

    const css = document.createElement("style");
    css.textContent = `
      .smf-scene[hidden] {display:none!important}
      .smf-scene {position:absolute;z-index:91;pointer-events:none;box-sizing:border-box;
        width:min(278px,calc(100vw - 28px));height:auto;aspect-ratio:4/3;
        border:1px solid #97714c;background:#110d12;box-shadow:0 6px 25px #0f090c9c;
        opacity:0;overflow:hidden}
      .smf-scene>video {display:block;width:100%;height:100%;object-fit:contain}
      .smf-music-dock:not([hidden]) .smf-scene {top:calc(100% + 34px);
        left:calc(50% + var(--scene-x,0px));transform:translateX(-50%)}
      .smf .fg-legend .smf-music-dock:not([hidden]) .smf-music {position:relative}
      .smf-scene-side {position:sticky;top:118px;height:0;z-index:89;pointer-events:none}
      .smf-scene-side>.smf-scene {right:0;top:0}
      .player>.smf-scene {top:114px;left:50%;transform:translateX(-50%);
        width:min(278px,calc(100vw - 16px),calc((100dvh - 122px) * 4 / 3))}
      @media(max-width:1040px){
        .smf-music-dock:not([hidden]) .smf-scene {top:calc(100% + 32px)}
        .smf-scene-side {top:104px}
      }
    `;
    document.head.append(css);

    let companion;
    if (isSheet) {
        companion = document.createElement("div");
        companion.className = "smf-scene-side";
        dock.after(companion);
    }

    let audio, paired = false, raf = 0, loaded = false, failed = false, starting = false, buffering = false;
    const events = ["playing", "play", "pause", "ended", "timeupdate", "seeking", "seeked",
        "ratechange", "waiting", "stalled", "emptied", "loadedmetadata"];

    function place() {
        const container = isSheet ? (audio === ownAudio ? dock.querySelector(".smf-music") : companion)
            : document.querySelector(".player");
        if (stage.parentNode !== container) container?.append(stage);
        if (!isSheet || audio !== ownAudio || stage.hidden) return;
        const center = dock.querySelector(".smf-wheel").getBoundingClientRect();
        const group = container.getBoundingClientRect();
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
        film.pause();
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
        const elapsed = audio.currentTime - clipStart;
        const running = !audio.paused && !audio.ended && !audio.seeking && !buffering;
        // A small fixed-height forum player cannot contain the image. Its
        // paired sheet presents the scene instead, using this same audio.
        const eligible = isSheet || (!paired && innerWidth >= 200 && innerHeight >= 235);
        if (eligible && !loaded && !failed && elapsed >= -preloadLead && elapsed < clipLength) {
            loaded = true;
            film.preload = "auto";
            film.src = new URL("assets/clips/scene-avez-vous-fini.mp4", document.baseURI);
        }
        const inScene = eligible && !failed && elapsed >= 0 && elapsed < clipLength && !audio.ended;
        if (!inScene) {
            if (!stage.hidden) stage.hidden = true;
            film.pause();
            if (loaded && elapsed < 0 && film.readyState && film.currentTime !== 0) film.currentTime = 0;
        } else {
            if (film.readyState >= 2 && stage.hidden) {
                stage.hidden = false;
                place();
            }
            stage.style.opacity = String(Math.max(0, Math.min(1, elapsed / fadeIn, (clipLength - elapsed) / fadeOut)));
            if (film.readyState >= 1 && !film.seeking) {
                if (Math.abs(film.currentTime - elapsed) > (running ? 0.075 : 0.035)) {
                    film.currentTime = elapsed;
                }
                if (film.playbackRate !== audio.playbackRate) film.playbackRate = audio.playbackRate;
                if (running && film.paused && !starting) {
                    starting = true;
                    film.play().catch(() => {}).finally(() => { starting = false; });
                } else if (!running && (!film.paused || starting)) {
                    film.pause();
                }
            }
        }
        if (running && eligible && !failed && elapsed > -0.5 && elapsed < clipLength) raf = requestAnimationFrame(update);
    }

    film.addEventListener("loadeddata", update);
    film.addEventListener("seeked", update);
    film.addEventListener("error", () => { failed = true; update(); });
    window.addEventListener("resize", () => { place(); update(); });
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
    let host = window.parent;
    try {
        if (window.frameElement?.id === "embed-frame" && window.parent.location.pathname === wrapperPath) {
            host = window.parent.parent;
        }
    } catch { /* forum hors origine */ }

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
