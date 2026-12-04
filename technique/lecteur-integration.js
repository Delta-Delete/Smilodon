// La fiche garde sa roue sauf si la page héberge déjà le lecteur flottant.
(() => {
    if (window.parent === window) return;

    const playerPath = new URL("lecteur.html", document.baseURI).pathname;
    const sheetPath = new URL("fiche-smilodon-v19.html", document.baseURI).pathname;
    const wrapperPath = "/duralasmetiers/embed.html";
    const inWrapper = window.frameElement?.id === "embed-frame"
        && window.parent.location.pathname === wrapperPath;
    const host = inWrapper ? window.parent.parent : window.parent;

    function syncPlayers(leaving) {
        let floatingPlayer = false;
        const docks = [];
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
                floatingPlayer = true;
            }
            if (doc.location.pathname === wrapperPath) {
                doc = doc.getElementById("embed-frame")?.contentDocument;
            }
            if (doc?.location.pathname === sheetPath) {
                const dock = doc.querySelector(".smf-music-dock");
                if (dock) docks.push(dock);
            }
        }

        for (const dock of docks) {
            if (floatingPlayer) dock.querySelector("audio").pause();
            dock.hidden = floatingPlayer;
        }
    }

    syncPlayers();
    window.addEventListener("pageshow", () => syncPlayers());
    if (location.pathname === playerPath) {
        window.addEventListener("pagehide", () => syncPlayers(window));
    }
})();
