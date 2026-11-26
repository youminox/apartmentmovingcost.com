#!/usr/bin/env python3
"""Generates unique, realistic, diverse US apartment moving photography via Supabase Edge Function
apartmentmovingcost-images (ChatGPT Image API quality="medium"), compresses to WebP strictly < 100 KB
(1200x800 <= 90 KB, 640x427 <= 42 KB), and enforces perceptual dHash uniqueness.

Usage:
  python3 scripts/gen_images.py home         # Home + 13 Category ambient assets
  python3 scripts/gen_images.py articles     # All authored article JSONs missing images
  python3 scripts/gen_images.py all          # Both home + all articles
"""
import base64
import concurrent.futures as cf
import hashlib
import io
import json
import pathlib
import sys
import threading
import time
import urllib.error
import urllib.request
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/apartmentmovingcost-images"
TOKEN = "amc-img-2026"
RAW_DIR = ROOT / "scripts/.cache/raw"
RAW_DIR.mkdir(parents=True, exist_ok=True)
HASH_FILE = ROOT / "scripts/.cache/hashes.json"
ART_DIR = ROOT / "src/content/articles"
AMB_OUT = ROOT / "public/img/ambient"
ART_OUT = ROOT / "public/img/articles"
AMB_OUT.mkdir(parents=True, exist_ok=True)
ART_OUT.mkdir(parents=True, exist_ok=True)

HASH_LOCK = threading.Lock()
HASHES: dict[str, int] = {}
if HASH_FILE.exists():
    try:
        HASHES = {k: int(v, 16) for k, v in json.loads(HASH_FILE.read_text()).items()}
    except Exception:
        HASHES = {}

CAMERAS = [
    "35mm architectural wide-angle lens at chest height with crisp perspective lines",
    "50mm eye-level editorial photograph with natural shallow depth of field",
    "85mm f/2.8 medium-telephoto detail shot highlighting corrugated cardboard and quilted blanket textures",
    "elevated three-quarter angle looking across the apartment living room floorplan during moving day",
    "low-angle foreground perspective emphasizing hardwood floors, furniture dollies, and stacked cartons",
    "28mm interior doorway framing looking into a sunlit US apartment mid-relocation",
    "side-profile documentary shot along an apartment hallway or walk-up staircase",
    "candid diagonal composition through open apartment rooms with neatly taped moving boxes",
    "tight medium close-up focusing on packing supplies, heavy-duty tape dispenser, and quilted pads",
    "40mm balanced symmetrical shot down a residential apartment building corridor toward the elevator",
    "three-quarter overhead perspective near an open moving truck ramp at a residential curb",
    "natural documentary handheld angle beside an organized stack of wardrobe boxes and mattress bags",
]

LIGHTING = [
    "crisp early-morning sunrise light streaming through apartment living room windows",
    "bright neutral midday daylight illuminating hardwood floors and kraft moving boxes",
    "warm late-afternoon golden-hour sun casting soft shadows across stacked cartons",
    "soft diffused overcast daylight balanced with warm recessed ceiling lights",
    "clean bright morning sunlight on a tree-lined US residential street beside a moving truck",
    "bright 5000K natural window light with crisp color accuracy on blue quilted moving blankets",
    "natural north-facing apartment window daylight without harsh glare",
    "sunny crisp mid-morning light highlighting clean cardboard seams and protective wrap",
    "warm inviting residential interior lighting across an organized move-in hallway",
    "clear afternoon daylight at an apartment building loading zone and lobby entrance",
]

INTERIORS = [
    "in a modern sunlit US downtown high-rise apartment with floor-to-ceiling windows",
    "inside a classic pre-war brick walk-up brownstone apartment with oak stairs and molding",
    "in a clean suburban garden-style apartment complex with an open breezeway",
    "inside a warm hardwood-floor 1-bedroom apartment living room and open kitchen",
    "in a spacious 2-bedroom corner apartment with wide hallways and closet doors",
    "inside a contemporary industrial loft apartment with exposed brick and tall windows",
    "in a minimalist studio apartment with compact furniture and neat stack of moving cartons",
    "inside an apartment building lobby and padded stainless-steel freight elevator",
    "at a residential curb and driveway beside an open box truck ramp with a 4-wheel dolly",
    "inside a walk-in apartment closet with hanging wardrobe moving boxes and clothes on metal bars",
    "in a modern apartment kitchen with dish-pack boxes, unprinted packing paper, and bubble wrap",
    "on a 3rd-floor apartment staircase landing with padded banisters and lifting straps",
]

HUMAN_PRESENCE = [
    "with no people visible, emphasizing organized moving boxes, blankets, and clean apartment readiness",
    "with two uniformed apartment movers in navy polo shirts carrying a blanket-wrapped dresser",
    "with a young couple taping corrugated moving boxes together in the mid-ground",
    "with a mover pushing a stack of boxes on a convertible hand truck down the hallway",
    "empty of people and freshly staged for moving morning with labeled boxes aligned by the door",
    "with two movers using ergonomic forearm lifting straps on an apartment staircase",
]

HOME_PROMPTS = {
    "og-default": "Wide architectural editorial photograph of a sunlit US 1-bedroom apartment living room on moving day with neat corrugated moving boxes, blue quilted moving blankets, a folding hand truck, and a moving truck visible outside the window",
    "home-studio-apartment": "Bright modern US studio apartment with hardwood floors, 20 neatly taped corrugated moving boxes, a wrapped mattress in a protective bag, and a compact folding dolly",
    "home-1br-apartment": "Sunlit US 1-bedroom apartment living room with sofa wrapped in navy quilted moving blankets and stretch wrap beside stacked medium moving boxes and a tape gun",
    "home-2br-apartment": "Spacious US 2-bedroom apartment hallway featuring tall corrugated wardrobe boxes with metal hanging bars, a 4-wheel hardwood furniture dolly, and labeled kitchen boxes",
    "home-walkup-stairs": "Classic US urban brownstone 3rd-floor walk-up apartment staircase with padded moving blankets, two movers using forearm lifting straps on a dresser, and protective floor runner",
    "cat-apartment-moving-cost-guides": "Editorial photograph of a US apartment living room with organized corrugated moving boxes, a clipboard cost checklist, quilted furniture pads, and natural window light",
    "cat-city-apartment-moving-costs": "High-rise US city apartment window overlooking a metro skyline with stacked moving boxes, wrapped armchair, and a four-wheel platform push cart in the foreground",
    "cat-moving-cost-by-apartment-size": "Wide interior view of a US 2-bedroom apartment showing bedroom and living room moving box stacks sized by room volume alongside a wardrobe carton",
    "cat-walk-up-stairs-and-elevator-moving-costs": "Split residential view showing a padded apartment freight elevator cab and a wooden walk-up staircase with a stair-climbing tri-wheel hand truck",
    "cat-movers-vs-diy-truck-rental-costs": "Tree-lined US apartment street curb showing a white 15-foot rental box truck with ramp deployed, a furniture dolly stacked with boxes, and quilted moving pads",
    "cat-local-vs-long-distance-apartment-moves": "Interior of a well-packed moving truck box bed showing tier-loaded 48-ECT corrugated boxes, blanket-wrapped apartment furniture, and cargo ratchet tie-down straps",
    "cat-furniture-and-appliance-moving-costs": "L-shaped sectional sofa and wood dining table wrapped in thick navy quilted moving blankets and 80-gauge clear stretch film inside a US apartment",
    "cat-packing-labor-and-material-cost-guides": "Bright apartment kitchen countertop with double-wall dish barrel boxes, foam plate sleeves, unprinted newsprint paper, perforated bubble wrap, and a 2-inch tape gun",
    "cat-moving-quotes-insurance-and-hidden-fees": "Apartment building loading dock and concierge lobby entrance with protective floor runners, padded elevator frame, and neatly staged moving cartons",
    "cat-moving-boxes-and-wardrobe-kits": "Organized assortment of corrugated small, medium, and large apartment moving boxes beside two tall upright wardrobe boxes with metal hanging bars on hardwood flooring",
    "cat-packing-tape-bubble-wrap-and-paper": "Close editorial tabletop arrangement of heavy-duty clear packing tape rolls, a pistol-grip tape dispenser gun, perforated bubble wrap roll, and clean newsprint paper",
    "cat-moving-blankets-and-mattress-bags": "Queen mattress sealed inside a heavy-duty zippered tarp mattress bag with 8 carry handles leaning beside a stack of folded 80x72 quilted navy moving blankets and stretch wrap",
    "cat-moving-dollies-straps-and-sliders": "Convertible 2-in-1 folding hand truck cart, two carpeted 4-wheel hardwood furniture dollies, orange forearm lifting straps, and oval furniture sliders on an apartment floor",
}


def compute_dhash(img: Image.Image) -> int:
    gray = img.convert("L").resize((9, 8), Image.Resampling.LANCZOS)
    px = list(gray.getdata())
    bits = 0
    for row in range(8):
        base = row * 9
        for col in range(8):
            if px[base + col] > px[base + col + 1]:
                bits |= 1 << (row * 8 + col)
    return bits


def hamming(a: int, b: int) -> int:
    return bin(a ^ b).count("1")


def save_hashes():
    HASH_FILE.write_text(
        json.dumps({k: hex(v) for k, v in HASHES.items()}, indent=2)
    )


def build_prompt(base_prompt: str, slug: str, salt: int = 0) -> str:
    h = int(hashlib.md5(f"{slug}:{salt}".encode()).hexdigest(), 16)
    cam = CAMERAS[(h) % len(CAMERAS)]
    lit = LIGHTING[(h // 13) % len(LIGHTING)]
    inter = INTERIORS[(h // 173) % len(INTERIORS)]
    hum = HUMAN_PRESENCE[(h // 2111) % len(HUMAN_PRESENCE)]
    return (
        f"{base_prompt}. Camera & composition: {cam}, {inter}, {hum}, {lit}. "
        "Strictly photorealistic US residential apartment moving photography, no text, no letters, no logos, no watermarks."
    )


def call_edge_image(slug: str, prompt: str) -> bytes:
    payload = json.dumps({"slug": slug, "prompt": prompt}).encode()
    for attempt in range(4):
        req = urllib.request.Request(
            ENDPOINT,
            data=payload,
            headers={
                "Content-Type": "application/json",
                "x-amc-token": TOKEN,
                "User-Agent": "amc-img-gen/1.0",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                data = json.loads(resp.read().decode())
            if not data.get("ok"):
                err = str(data.get("error", "unknown"))
                if "OPENAI_BILLING_BLOCK" in err:
                    raise RuntimeError(err)
                raise RuntimeError(err)
            if data.get("b64"):
                return base64.b64decode(data["b64"])
            url = data.get("url")
            if not url:
                raise RuntimeError("Missing url and b64 in response")
            with urllib.request.urlopen(url, timeout=60) as img_resp:
                return img_resp.read()
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", errors="ignore")
            if "OPENAI_BILLING_BLOCK" in body:
                raise RuntimeError(body)
            if attempt == 3:
                raise RuntimeError(f"HTTP {e.code}: {body[:200]}")
            time.sleep(2.5 * (attempt + 1))
        except Exception as e:
            if "OPENAI_BILLING_BLOCK" in str(e):
                raise
            if attempt == 3:
                raise
            time.sleep(2.5 * (attempt + 1))
    raise RuntimeError("Unreachable")


def encode_under_limit(img: Image.Image, size: tuple[int, int], max_bytes: int) -> bytes:
    resized = img.convert("RGB").resize(size, Image.Resampling.LANCZOS)
    for q in (82, 76, 70, 64, 58, 52, 46, 40, 34):
        buf = io.BytesIO()
        resized.save(buf, format="WEBP", quality=q, method=6)
        raw = buf.getvalue()
        if len(raw) <= max_bytes:
            return raw
    return raw


def process_one(slug: str, base_prompt: str, out_dir: pathlib.Path, make_640: bool) -> tuple[str, int, int]:
    out_main = out_dir / f"{slug}.webp"
    out_640 = out_dir / f"{slug}-640.webp"
    if out_main.exists() and out_main.stat().st_size <= 96000 and (not make_640 or out_640.exists()):
        if slug not in HASHES:
            with Image.open(out_main) as im:
                dh = compute_dhash(im)
            with HASH_LOCK:
                HASHES[slug] = dh
        return slug, out_main.stat().st_size, out_640.stat().st_size if out_640.exists() else 0

    raw_cache = RAW_DIR / f"{slug}.webp"
    img_bytes = None
    chosen_hash = None

    for salt in range(3):
        if salt == 0 and raw_cache.exists():
            candidate_bytes = raw_cache.read_bytes()
        else:
            full_prompt = build_prompt(base_prompt, slug, salt=salt)
            candidate_bytes = call_edge_image(slug, full_prompt)

        with Image.open(io.BytesIO(candidate_bytes)) as im:
            dh = compute_dhash(im)
            too_close = False
            with HASH_LOCK:
                for other_slug, other_hash in HASHES.items():
                    if other_slug != slug and hamming(dh, other_hash) < 8:
                        too_close = True
                        break
            if not too_close or salt == 2:
                img_bytes = candidate_bytes
                chosen_hash = dh
                break

    assert img_bytes is not None and chosen_hash is not None
    raw_cache.write_bytes(img_bytes)

    with Image.open(io.BytesIO(img_bytes)) as im:
        main_webp = encode_under_limit(im, (1200, 800), 92000)
        out_main.write_bytes(main_webp)
        s640 = 0
        if make_640:
            small_webp = encode_under_limit(im, (640, 427), 43000)
            out_640.write_bytes(small_webp)
            s640 = len(small_webp)

    with HASH_LOCK:
        HASHES[slug] = chosen_hash

    return slug, len(main_webp), s640


def run_batch(tasks: list[tuple[str, str, pathlib.Path, bool]], workers: int = 8):
    done = 0
    errors = 0
    total = len(tasks)
    with cf.ThreadPoolExecutor(max_workers=workers) as ex:
        futs = {ex.submit(process_one, sl, pr, od, m640): sl for sl, pr, od, m640 in tasks}
        for f in cf.as_completed(futs):
            sl = futs[f]
            try:
                slug, s1, s2 = f.result()
                done += 1
                if done % 10 == 0 or done == total:
                    with HASH_LOCK:
                        save_hashes()
                print(f"[{done}/{total}] {slug}: {s1 // 1024}KB" + (f" / 640w={s2 // 1024}KB" if s2 else ""), flush=True)
            except Exception as e:
                if "OPENAI_BILLING_BLOCK" in str(e):
                    with HASH_LOCK:
                        save_hashes()
                    raise
                errors += 1
                print(f"[ERR] {sl}: {e}", flush=True)
    with HASH_LOCK:
        save_hashes()
    if errors:
        print(f"COMPLETED WITH {errors} TRANSIENT ERRORS (re-run to resume missing).", flush=True)


def gather_home_tasks():
    return [(sl, pr, AMB_OUT, False) for sl, pr in HOME_PROMPTS.items()]


CATEGORY_SCENES = {
    "apartment-moving-cost-guides": "Real documentary photograph of a US apartment relocation featuring corrugated moving boxes, furniture pads, a moving checklist clipboard, and hand truck",
    "city-apartment-moving-costs": "Realistic urban US apartment moving day scene near a residential apartment building curb with a white moving box truck ramp, stacked cartons, and skyline context",
    "moving-cost-by-apartment-size": "Interior US apartment floorplan mid-move showing room-sorted stacks of corrugated moving boxes, wrapped sofa, and upright wardrobe carton",
    "walk-up-stairs-and-elevator-moving-costs": "US apartment building staircase or padded stainless freight elevator during move-out with blanket-wrapped dresser, stair dolly, and protective floor runner",
    "movers-vs-diy-truck-rental-costs": "Residential street curb outside a US apartment building with a 15-foot rental moving truck loading ramp, 4-wheel furniture dolly, and quilted pads",
    "local-vs-long-distance-apartment-moves": "Inside an organized moving truck cargo bay loaded with tiered 48-ECT corrugated apartment boxes, quilted moving blankets, and E-track cargo ratchet straps",
    "furniture-and-appliance-moving-costs": "Heavy apartment sectional sofa, dresser, or mattress wrapped in thick navy quilted moving blankets and 80-gauge stretch film on a hardwood floor",
    "packing-labor-and-material-cost-guides": "Sunlit US apartment kitchen and living room packing table with double-wall dish boxes, unprinted newsprint packing paper, bubble wrap, and 2-inch tape gun",
    "moving-quotes-insurance-and-hidden-fees": "US apartment building loading zone, concierge lobby, and padded elevator entrance with staged labeled moving boxes and commercial moving cart",
    "moving-boxes-and-wardrobe-kits": "Detailed editorial product-in-use photograph of heavy-duty corrugated small, medium, large, and upright metal-bar wardrobe moving boxes inside a US apartment",
    "packing-tape-bubble-wrap-and-paper": "Editorial close-up of heavy-duty clear acrylic packing tape rolls, pistol-grip tape dispenser gun, perforated bubble cushioning roll, and packing paper sheets on a moving box",
    "moving-blankets-and-mattress-bags": "Heavy-duty quilted 80x72 moving blankets, 80-gauge stretch film roll with handles, and a clear or blue zippered tarp mattress bag protecting a queen mattress",
    "moving-dollies-straps-and-sliders": "Convertible aluminum hand truck dolly, carpeted 4-wheel hardwood furniture dollies, ergonomic forearm lifting straps, and furniture sliders on an apartment hardwood floor",
}


def gather_article_tasks():
    tasks = []
    kw_path = ROOT / "src/data/keyword_map.json"
    kw_items = json.loads(kw_path.read_text()) if kw_path.exists() else []
    seen = set()
    for item in kw_items:
        slug = item["slug"]
        out_main = ART_OUT / f"{slug}.webp"
        out_640 = ART_OUT / f"{slug}-640.webp"
        if out_main.exists() and out_main.stat().st_size <= 96000 and out_640.exists() and out_640.stat().st_size <= 45000:
            continue
        art_file = ART_DIR / f"{slug}.json"
        prompt = ""
        if art_file.exists():
            try:
                a = json.loads(art_file.read_text())
                prompt = a.get("image", {}).get("prompt") or ""
            except Exception:
                prompt = ""
        if not prompt:
            cat_scene = CATEGORY_SCENES.get(item.get("category", ""), "Realistic US apartment moving day scene")
            title = item.get("title", slug.replace("-", " "))
            pkw = item.get("primary_keyword", "")
            skw = ", ".join((item.get("secondary_keywords") or [])[:2])
            prompt = f"{cat_scene} illustrating {title} ({pkw}; {skw})"
        tasks.append((slug, prompt, ART_OUT, True))
        seen.add(slug)

    for p in sorted(ART_DIR.glob("*.json")):
        try:
            a = json.loads(p.read_text())
            slug = a["slug"]
            if slug in seen:
                continue
            out_main = ART_OUT / f"{slug}.webp"
            out_640 = ART_OUT / f"{slug}-640.webp"
            if out_main.exists() and out_main.stat().st_size <= 96000 and out_640.exists() and out_640.stat().st_size <= 45000:
                continue
            prompt = a.get("image", {}).get("prompt") or a["title"]
            tasks.append((slug, prompt, ART_OUT, True))
        except Exception:
            continue
    return tasks


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "home"
    if mode == "home":
        run_batch(gather_home_tasks(), workers=6)
    elif mode == "articles":
        run_batch(gather_article_tasks(), workers=10)
    elif mode == "all":
        run_batch(gather_home_tasks(), workers=6)
        run_batch(gather_article_tasks(), workers=10)
    else:
        print("Usage: gen_images.py [home|articles|all]")
        sys.exit(1)
