"""Parcours mobile de la fiche en iframe. Lancer avec Python et Playwright."""
from contextlib import ExitStack
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from unittest import TestCase, main

from playwright.sync_api import expect, sync_playwright


class StaticFiles(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass


class FortuneMobile(TestCase):
    def test_entree_commandes_et_retour(self):
        root = Path(__file__).resolve().parents[2]
        handler = partial(StaticFiles, directory=str(root))
        with ExitStack() as stack:
            server = stack.enter_context(ThreadingHTTPServer(("127.0.0.1", 0), handler))
            Thread(target=server.serve_forever, daemon=True).start()
            stack.callback(server.shutdown)
            url = f"http://127.0.0.1:{server.server_port}/fiche-smilodon-v19.html"
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=which("chromium"))
                page = browser.new_page(viewport={"width": 320, "height": 568},
                                        is_mobile=True, has_touch=True, reduced_motion="reduce")
                page.set_content(
                    '<meta name="viewport" content="width=device-width,initial-scale=1">'
                    '<style>body{margin:0}iframe{display:block;width:100%;height:100vh;border:0}</style>'
                    f'<div style="height:600px"></div><iframe title="Fiche" src="{url}"></iframe>'
                    '<div style="height:600px"></div>'
                )
                page.locator("iframe").scroll_into_view_if_needed()
                frame = page.frame_locator("iframe")
                entry = frame.get_by_role("button", name="Défier Dame Fortune")
                entry.scroll_into_view_if_needed()
                entry_y = entry.bounding_box()["y"]
                entry.tap()
                field = frame.locator(".fg-field")
                expect(field).to_be_focused()
                expect(frame.locator(".fg-start-cue")).to_be_visible()
                expect(frame.locator(".fg-time")).to_have_text("30 s")
                label = frame.locator(".fg-instrument:last-child .fg-stat-label").bounding_box()
                self.assertGreaterEqual(frame.locator(".fg-time").bounding_box()["y"],
                                        label["y"] + label["height"])
                expect(frame.locator(".fg-legend .smf-wheel-button")).to_be_visible()

                field.press("ArrowRight")
                expect(frame.locator(".fg-start-cue")).to_be_hidden()
                expect(frame.locator(".fg-time")).to_have_text("29 s")
                field.press("Escape")
                expect(entry).to_be_focused()
                self.assertAlmostEqual(entry.bounding_box()["y"], entry_y, delta=2)
                expect(frame.locator(".smf > .smf-music-dock .smf-wheel-button")).to_be_visible()
                browser.close()


if __name__ == "__main__":
    main()
