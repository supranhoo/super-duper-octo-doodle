"""Run with Python Playwright, installed Chromium, and ffprobe on PATH."""
import json
import os
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZipFile

from playwright.sync_api import sync_playwright


def run(browser, folder, title, points):
    page = browser.new_page(accept_downloads=True)
    page.route("http://localhost/**", lambda route: route.fulfill(
        body=Path("index.html").read_text(encoding="utf-8"), content_type="text/html"
    ) if route.request.url.endswith("/") else route.fulfill(json=[]))
    layout = "timeline" if title == "Trainee induction" else "action"
    slide = {"title": title, "layout": layout, "items": points}
    deck_requests = []
    def generation(route):
        video = route.request.url.endswith("/video")
        if video:
            assert len(route.request.post_data_json["slides"]) == 2
        else:
            deck_requests.append(route.request.post_data_json)
        plan = {"scenes": [{"index": i, "seconds": 4, "caption": f"{title} scene {i+1}"} for i in range(2)]} if video else {"title": title, "slides": [slide]}
        route.fulfill(json={"text": json.dumps(plan), "usage": {"input_tokens": 10, "output_tokens": 20}})
    page.route("**/generate/*", generation)
    page.goto("http://localhost/")
    passage = points[0]["detail"]
    page.locator("#reference").fill(passage)
    page.locator("#brief").fill(title)
    requirements = {"audience": "New supervisors", "objective": "Explain the example", "language": "English",
                    "depth": "Introductory", "targetLength": "Two slides", "brandDirection": "Neutral green",
                    "sourcePolicy": "Use the supplied excerpt only"}
    page.locator("#deckBrief > summary").click()
    for key, value in requirements.items():
        page.locator("#" + key).fill(value)
    if title == "Calibration KPI":
        page.locator("#outline").fill("")
        page.locator("#outlineDeck").click()
        assert "at least one heading" in page.locator("#mediaStatus").inner_text()
        assert not deck_requests
        page.locator("#outline").fill("Total records\nRemoved topic\nCompletion")
        page.locator("#outline").fill("Completion\nTotal records")
    with page.expect_download() as deck:
        page.locator("#outlineDeck" if title == "Calibration KPI" else "#aiDeck").click()
    assert len(deck_requests) == 1
    assert all(value in deck_requests[0]["brief"] for value in requirements.values())
    if title == "Calibration KPI":
        assert deck_requests[0]["brief"].endswith("1. Completion\n2. Total records")
        assert "Removed topic" not in deck_requests[0]["brief"]
        assert page.locator("#brief").input_value() == title
    pptx = folder / (title + ".pptx")
    deck.value.save_as(pptx)
    with ZipFile(pptx) as archive:
        assert archive.testzip() is None
        assert title.encode() in archive.read("ppt/slides/slide2.xml")
        assert "ppt/theme/theme1.xml" in archive.namelist()
    with page.expect_download(timeout=30000) as film:
        page.locator("#aiFilm").click()
    path = folder / (title + ".webm")
    film.value.save_as(path)
    frames = json.loads(subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_packets","-show_entries","packet=pts_time","-of","json",str(path)]))["packets"]
    last = float(frames[-1]["pts_time"])
    print(title, "last frame timestamp", last, flush=True)
    assert 7.5 <= last <= 10, "Last scene was cut short"
    page.route("**/playback.webm", lambda r: r.fulfill(path=str(path), content_type="video/webm"))
    played = page.evaluate("""async () => {
      const v=document.createElement('video'); v.muted=true; document.body.append(v);
      const ended=new Promise((resolve,reject)=>{v.onended=()=>resolve([v.videoWidth,v.videoHeight,v.currentTime]);v.onerror=reject;setTimeout(()=>reject(Error('Playback timed out')),20000)});
      v.src='/playback.webm'; await v.play(); return ended;
    }""")
    assert played[:2] == [1280,720] and played[2] >= 7.5, played
    print("Chromium played through ended:", played, flush=True)
    page.locator("#mediaEditor > summary").click()
    page.locator("#savedVideoFormat").select_option("mp4")
    accent = "#ab3545" if title == "Trainee induction" else "#345fab"
    footer = title + " learning studio"
    page.locator("#brandPanel > summary").click()
    page.locator("#profileName").fill(title)
    font = "Georgia" if title == "Trainee induction" else "Times New Roman"
    profile_layout = "process" if title == "Trainee induction" else "action"
    page.locator("#profileLayout").select_option(profile_layout)
    page.locator("#profileFont").select_option(font)
    page.locator("#profileColor").fill(accent)
    page.locator("#profileFooter").fill(footer)
    import base64
    logo = page.evaluate("""() => {
        const c=document.createElement('canvas');c.width=72;c.height=32;
        const ctx=c.getContext('2d');ctx.fillStyle='#f51192';ctx.fillRect(0,0,72,32);
        return c.toDataURL().split(',')[1];
    }""")
    page.locator("#profileLogo").set_input_files({"name":"synthetic.png","mimeType":"image/png","buffer":base64.b64decode(logo)})
    page.locator("#applyBrand").click()
    page.wait_for_function("document.getElementById('brandPreset').value !== ''")
    page.locator("#savedSlide").select_option(index=1)
    if title == "Trainee induction":
        assert page.locator("#slideLayout").input_value() == "process"
        with page.expect_download() as branded:
            page.locator("#savedPpt").click()
        with ZipFile(branded.value.path()) as archive:
            assert b">01</a:t>" in archive.read("ppt/slides/slide2.xml")
            assert b">01</a:t>" not in archive.read("ppt/slides/slide1.xml")
        page.locator("#slideLayout").select_option("timeline")
    page.locator("#sceneTransition").select_option("fade")
    pixel = "() => Array.from(document.getElementById('slidePreview').getContext('2d').getImageData(5,650,1,1).data).slice(0,3)"
    original = page.evaluate(pixel)
    page.locator("#previewScene").click()
    page.wait_for_function("("+pixel+")().join(',') === '16,47,41'")
    page.wait_for_function("document.getElementById('previewScene').textContent.startsWith('Preview')", timeout=7000)
    assert page.evaluate(pixel) == original
    page.locator("#slideSource").fill("Training example, page 1")
    page.locator("#slideQuote").fill("A passage absent from the reference")
    page.locator("#applySlide").click()
    assert "exact supporting passage" in page.locator("#slideFeedback").inner_text()
    page.locator("#slideQuote").fill(passage)
    page.locator("#checkEvidence").click()
    assert "Add a source" in page.locator("#evidenceReport").inner_text()
    narration = "Explain the example aloud.\nPause before the next point."
    page.locator("#sceneNarration").fill(narration)
    note = "Ask the group & discuss <evidence>."
    page.locator("#speakerNotes").fill(note + "\nPause for questions.")
    page.locator("#applySlide").click()
    page.locator("#checkEvidence").click()
    report = page.locator("#evidenceReport").inner_text()
    if title == "Calibration KPI":
        assert "96" in report and "absent from the passage" in report
    else:
        assert "Passage located" in report
    page.locator("#reference").fill("Revised synthetic source")
    page.locator("#checkEvidence").click()
    assert "missing from the current draft" in page.locator("#evidenceReport").inner_text()
    page.locator("#reference").fill(passage)
    with page.expect_download() as annotated:
        page.locator("#savedPpt").click()
    annotated.value.save_as(pptx)
    from xml.etree import ElementTree
    with ZipFile(pptx) as archive:
        if title == "Trainee induction":
            slide_xml = ElementTree.fromstring(archive.read("ppt/slides/slide2.xml"))
            ns = {"p":"http://schemas.openxmlformats.org/presentationml/2006/main",
                  "a":"http://schemas.openxmlformats.org/drawingml/2006/main"}
            shapes = slide_xml.findall(".//p:sp", ns)
            assert any(shape.find(".//a:srgbClr[@val='81A99A']", ns) is not None and
                       shape.find(".//a:ext[@cx='10820400'][@cy='57150']", ns) is not None for shape in shapes)
        for part in ("ppt/slides/slide1.xml", "ppt/slides/slide2.xml"):
            xml = archive.read(part).decode()
            assert f'typeface="{font}"' in xml
            assert '<p:pic>' in xml and 'r:embed="rId3"' in xml
            assert archive.read("ppt/media/logo1.png").startswith(b"\x89PNG")
            assert footer in xml and accent[1:] in xml.lower()
        notes = ElementTree.fromstring(archive.read("ppt/notesSlides/notesSlide2.xml"))
        assert list(notes.itertext()) == [note, "Pause for questions.", "Source: Training example, page 1", passage]
        assert b"notesSlide2.xml" in archive.read("ppt/slides/_rels/slide2.xml.rels")
        assert "ppt/notesSlides/notesSlide1.xml" not in archive.namelist()
    with page.expect_download() as handout:
        page.locator("#trainerHandout").click()
    handout_path = folder / (title + " - Trainer handout.html")
    handout.value.save_as(handout_path)
    preview = browser.new_page()
    preview.goto(handout_path.resolve().as_uri())
    assert preview.locator("section").count() == 2
    assert preview.locator("img").evaluate_all("(imgs) => imgs.every(img => img.naturalWidth === 1280)")
    assert "Training example, page 1" in preview.locator("section").nth(1).inner_text()
    assert note in preview.locator("section").nth(1).inner_text()
    assert all(point["detail"] in preview.locator("section").nth(1).inner_text() for point in points)
    printed = folder / (title + " - Trainer handout.pdf")
    preview.pdf(path=str(printed), prefer_css_page_size=True)
    details = subprocess.check_output(["pdfinfo", str(printed)], text=True)
    assert any(line.split() == ["Pages:", "2"] for line in details.splitlines())
    assert "Pause for questions." in subprocess.check_output(["pdftotext", str(printed), "-"], text=True)
    preview.close()
    page.locator("#draftTransfer > summary").click()
    with page.expect_download() as backup:
        page.locator("#backupDraft").click()
    backup_path = folder / (title + ".json")
    backup.value.save_as(backup_path)
    recovered = browser.new_page(accept_downloads=True)
    recovered.route("http://localhost/**", lambda route: route.fulfill(
        body=Path("index.html").read_text(encoding="utf-8"), content_type="text/html"
    ) if route.request.url.endswith("/") else route.fulfill(json=[]))
    recovered.goto("http://localhost/")
    recovered.locator("#draftTransfer > summary").click()
    recovered.locator("#restoreDraft").set_input_files(backup_path)
    recovered.wait_for_function("document.getElementById('document').options.length === 2")
    for key, value in requirements.items():
        assert recovered.locator("#" + key).input_value() == value
    recovered.locator("#mediaEditor > summary").click()
    recovered.locator("#savedSlide").select_option(index=1)
    assert recovered.locator("#slideLayout").input_value() == ("timeline" if title == "Trainee induction" else "action")
    assert recovered.locator("#sceneNarration").input_value() == narration
    with recovered.expect_download() as subtitles:
        recovered.locator("#downloadCaptions").click()
    subtitle_path = folder / (title + ".vtt")
    subtitles.value.save_as(subtitle_path)
    packets = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "s:0", "-show_packets",
        "-show_entries", "packet=pts_time,duration_time", "-of", "json", str(subtitle_path)
    ]))["packets"]
    assert [(float(p["pts_time"]), float(p["duration_time"])) for p in packets] == [(0, 4), (4, 4)]
    with recovered.expect_download() as script:
        recovered.locator("#downloadScript").click()
    script_path = folder / (title + " - Narration.txt")
    script.value.save_as(script_path)
    cues = script_path.read_text(encoding="utf-8")
    assert cues == f"0:00–0:04  {title}\n{title} scene 1\n\n0:04–0:08  {title}\n{narration}"
    assert recovered.locator("#profileLayout").input_value() == profile_layout
    assert recovered.locator("#profileFont").input_value() == font
    assert font in recovered.locator("#slidePreview").evaluate("(c) => c.getContext(\u00272d\u0027).font")
    assert recovered.locator("#profileFooter").input_value() == footer
    rgb = recovered.locator("#slidePreview").evaluate("(c) => [...c.getContext('2d').getImageData(5,3,1,1).data].slice(0,3)")
    assert bytes(rgb).hex() == accent[1:]
    logo_rgb = recovered.locator("#slidePreview").evaluate("(c) => [...c.getContext(\u00272d\u0027).getImageData(1065,692,1,1).data].slice(0,3)")
    assert bytes(logo_rgb).hex() == "f51192"
    assert recovered.locator("#speakerNotes").input_value().startswith(note)
    assert recovered.locator("#sceneTransition").input_value() == "fade"
    with recovered.expect_download() as restored:
        recovered.locator("#savedPpt").click()
    with ZipFile(restored.value.path()) as actual, ZipFile(pptx) as expected:
        assert set(actual.namelist()) == set(expected.namelist())
        assert all(actual.read(name) == expected.read(name) for name in expected.namelist())
    page.close()
    page = recovered
    page.locator("#savedVideoFormat").select_option("mp4")
    narrated = title == "Trainee induction"
    if narrated:
        tone = subprocess.check_output(["ffmpeg", "-v", "error", "-f", "lavfi", "-i",
            "sine=frequency=440:duration=2", "-f", "wav", "pipe:1"])
        page.locator("#voiceTrack").set_input_files({"name":"synthetic.wav","mimeType":"audio/wav","buffer":tone})
        page.locator("#voiceGain").fill("60")
    with page.expect_download(timeout=30000) as export:
        page.locator("#savedVideo").click()
    mp4 = folder / (title + ".mp4")
    assert export.value.suggested_filename.endswith(".mp4")
    export.value.save_as(mp4)
    info = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(mp4)
    ]))
    assert "mp4" in info["format"]["format_name"].split(",")
    video = next(stream for stream in info["streams"] if stream["codec_type"] == "video")
    assert (video["width"], video["height"]) == (1280, 720)
    assert any(stream["codec_type"] == "audio" for stream in info["streams"]) == narrated
    if narrated:
        import array
        samples = array.array("h", subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(mp4),
            "-map", "0:a:0", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"]))
        assert max(samples[:16000]) > 500
        assert max(map(abs, samples[24000:32000])) < 100
    assert 7.5 <= float(info["format"]["duration"]) <= 10
    subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", str(mp4), "-f", "null", "-"], check=True)
    # Check the synthetic magenta logo inside the encoded second scene.
    logo_pixel = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(mp4), "-ss", "5", "-frames:v", "1",
        "-vf", "crop=4:4:1064:690,scale=1:1,format=rgb24", "-f", "rawvideo", "-"
    ])
    assert len(logo_pixel) == 3 and all(
        abs(actual - expected) < 30
        for actual, expected in zip(logo_pixel, (245, 17, 146))
    ), logo_pixel
    # Sample the decoded second scene across its 600 ms entrance.
    def brightness(at):
        pixel = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(mp4),
            "-ss", str(at), "-frames:v", "1", "-vf", "scale=1:1,format=gray",
            "-f", "rawvideo", "-"])
        return pixel[0]
    early, middle, settled = [brightness(at) for at in (4.05, 4.30, 4.85)]
    assert early + 20 < middle < settled - 20, (early, middle, settled)
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as scratch:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), args=["--no-sandbox"])
        output = Path(os.environ.get("MEDIA_ACCEPTANCE_OUTPUT", scratch))
        output.mkdir(parents=True, exist_ok=True)
        for title, pairs in [("Trainee induction", [("Arrival","Collect your badge"),("Orientation","Meet your trainer")]),("Calibration KPI", [("On time","48 of 50 records"),("Completion","96 percent")])]:
            run(browser, output, title, [{"label":a,"detail":b} for a,b in pairs])
        browser.close()
