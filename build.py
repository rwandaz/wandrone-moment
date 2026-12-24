#!/usr/bin/env python3
"""Zero-dependency static builder for Karsa Undangan.

Reads src/site.json and every src/clients/<slug>/data.json,
then generates static HTML pages inside dist/ ready for Netlify.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
import html
import json
import shutil
from pathlib import Path
from urllib.parse import quote, urlparse

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
DIST = ROOT / "dist"


def esc(value: object) -> str:
    return html.escape(str(value or ""), quote=True)


def abs_url(domain: str, path: str) -> str:
    if not path:
        return ""
    if path.startswith(("http://", "https://")):
        return path
    base = domain.rstrip("/")
    rel = path if path.startswith("/") else f"/{path}"
    return f"{base}{rel}"


def render_template(template: str, context: dict[str, str]) -> str:
    output = template
    for key, value in context.items():
        output = output.replace(f"{{{{{key}}}}}", value)
    return output


def build_couple_html(client: dict) -> str:
    cover = client.get("coverImage") or "/assets/photo-ivory.jpg"

    def card(person: dict, speed: str, role_label: str) -> str:
        full_name = person.get("fullName", "").strip()
        initial = full_name[:1].upper() if full_name else "&"
        ig = person.get("instagram", "")
        ig_html = (
            f'<p style="margin:0;font-size:0.82rem;color:var(--accent-strong);font-weight:600;">{esc(ig)}</p>'
            if ig
            else ""
        )
        photo = person.get("photo", "")
        if photo and "placeholder-couple.svg" not in photo:
            media_html = f'<img class="couple-avatar" src="{esc(photo)}" alt="{esc(full_name)}" loading="lazy">'
        else:
            media_html = (
                f'<div class="couple-medallion" style="background-image:url(\'{esc(cover)}\')" role="img" aria-label="{esc(full_name)}">'
                f'<span class="couple-medallion-scrim" aria-hidden="true"></span>'
                f'<span class="couple-medallion-initial" aria-hidden="true">{esc(initial)}</span>'
                f'<small class="couple-medallion-role" aria-hidden="true">{esc(role_label)}</small>'
                '</div>'
            )
        return (
            f'<article class="couple-card" data-parallax="{speed}" data-parallax-desktop-only="true">'
            f"{media_html}"
            f'<h3 class="couple-name">{esc(full_name)}</h3>'
            f'<p class="couple-parents">{esc(person.get("parents", ""))}</p>'
            f"{ig_html}"
            "</article>"
        )

    honoree = client.get("honoree")
    if honoree:
        role = client.get("honoreeRole", "Acara Spesial")
        return card(honoree, "0", role)

    groom = client.get("groom", {})
    bride = client.get("bride", {})
    return f'{card(groom, "-0.05", "Mempelai Pria")}<div class="couple-amp" aria-hidden="true">&amp;</div>{card(bride, "0.05", "Mempelai Wanita")}'


def build_events_html(events: list[dict]) -> str:
    pin_icon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>'
    parts = []
    for ev in events:
        maps_url = ev.get("mapsUrl", "")
        maps_btn = (
            f'<a href="{esc(maps_url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="margin-top:0.95rem;">{pin_icon} Buka Google Maps</a>'
            if maps_url
            else ""
        )
        parts.append(
            '<article class="event-card">'
            f'<h3>{esc(ev.get("title", ""))}</h3>'
            f'<p class="event-meta"><strong>{esc(ev.get("date", ""))}</strong></p>'
            f'<p class="event-meta">{esc(ev.get("time", ""))}</p>'
            f'<p class="event-meta" style="margin-top:0.7rem;color:var(--ink);font-weight:600;">{esc(ev.get("venue", ""))}</p>'
            f'<p class="event-meta">{esc(ev.get("address", ""))}</p>'
            f"{maps_btn}"
            "</article>"
        )
    return "\n".join(parts)


FONT_MAP = {
    "songket-maroon": "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
    "keraton-jawa": "https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap",
    "ranah-minang": "https://fonts.googleapis.com/css2?family=Prata&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
    "lontar-bali": "https://fonts.googleapis.com/css2?family=Cormorant+Infant:ital,wght@0,500;0,600;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
    "priangan-sunda": "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600;700&display=swap",
    "dark-cinematic": "https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,wght@0,500;0,600;1,500&family=Space+Grotesk:wght@400;500;600;700&display=swap",
    "elegan-ivory": "https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,500;0,600;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
    "modern-sage": "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=DM+Sans:wght@400;500;600;700&display=swap",
    "wedding-gazette": "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap",
    "korean-quiet": "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Newsreader:ital,wght@0,400;0,500;1,400&display=swap",
}

DEFAULT_LAYOUT = {
    "songket-maroon": "royal-split",
    "keraton-jawa": "heritage-scroll",
    "ranah-minang": "minang-gable",
    "lontar-bali": "bali-coastal",
    "priangan-sunda": "sunda-grace",
    "dark-cinematic": "cinema-wide",
    "elegan-ivory": "editorial-mag",
    "modern-sage": "botanical-garden",
    "wedding-gazette": "gazette-press",
    "korean-quiet": "korean-quiet",
}


def build_story_section(story: list[dict]) -> str:
    if not story:
        return ""
    items = "\n".join(
        '<article class="timeline-item">'
        f'<span class="timeline-year">{esc(item.get("year", ""))}</span>'
        f'<h4>{esc(item.get("title", ""))}</h4>'
        f'<p>{esc(item.get("text", ""))}</p>'
        "</article>"
        for item in story
    )
    return (
        '<section class="inv-section reveal">'
        '<div class="inv-inner">'
        '<div class="ornament" aria-hidden="true"><span class="ornament-diamond"></span></div>'
        '<h2 class="section-title">Kisah Kami</h2>'
        f'<div class="timeline">{items}</div>'
        "</div>"
        "</section>"
    )


def build_gallery_section(gallery: list[str], couple_short: str) -> str:
    if not gallery:
        return ""
    imgs = "\n".join(
        f'<img src="{esc(src)}" data-parallax="{"-0.06" if i % 2 == 0 else "0.06"}" data-parallax-desktop-only="true" alt="Galeri {esc(couple_short)}" loading="lazy">'
        for i, src in enumerate(gallery)
    )
    return (
        '<section class="inv-section inv-section--alt reveal" id="galeri">'
        '<div class="inv-inner">'
        '<div class="ornament" aria-hidden="true"><span class="ornament-diamond"></span></div>'
        '<h2 class="section-title">Galeri Foto</h2>'
        f'<div class="gallery-grid">{imgs}</div>'
        "</div>"
        "</section>"
    )


def build_gift_section(gifts: list[dict]) -> str:
    if not gifts:
        return ""
    copy_icon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'
    cards = "\n".join(
        '<article class="gift-card">'
        f'<div class="gift-bank">{esc(g.get("bank", ""))}</div>'
        f'<div class="gift-number">{esc(g.get("number", ""))}</div>'
        f'<p class="gift-owner">a.n. {esc(g.get("owner", ""))}</p>'
        f'<button type="button" class="btn btn-outline btn-sm" data-copy="{esc(g.get("number", ""))}">{copy_icon} Salin Nomor</button>'
        "</article>"
        for g in gifts
    )
    return (
        '<section class="inv-section reveal">'
        '<div class="inv-inner">'
        '<div class="ornament" aria-hidden="true"><span class="ornament-diamond"></span></div>'
        '<h2 class="section-title">Amplop Digital</h2>'
        '<p class="section-lead">Doa restu Anda merupakan karunia terindah bagi kami. Jika berkenan memberikan tanda kasih, dapat melalui rekening berikut:</p>'
        f'<div class="gift-grid">{cards}</div>'
        "</div>"
        "</section>"
    )


def build_calendar_button(client: dict) -> str:
    iso = client.get("countdownIso", "")
    if not iso:
        return ""
    try:
        dt = datetime.fromisoformat(iso).astimezone(timezone.utc)
    except ValueError:
        return ""
    end = dt + timedelta(hours=3)
    dates = f"{dt.strftime('%Y%m%dT%H%M%SZ')}/{end.strftime('%Y%m%dT%H%M%SZ')}"
    title = f"Undangan: {client.get('coupleShort', 'Acara')}"
    events = client.get("events", [])
    location = events[0].get("venue", "") if events else ""
    url = (
        "https://calendar.google.com/calendar/render?action=TEMPLATE"
        f"&text={quote(title)}&dates={quote(dates)}&location={quote(location)}"
    )
    cal_icon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>'
    return f'<a href="{esc(url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="margin-top:1.1rem;">{cal_icon} Simpan ke Kalender</a>'


def build_livestream_section(client: dict) -> str:
    url = (client.get("liveStreamUrl") or "").strip()
    if not url:
        return ""
    platform = client.get("liveStreamPlatform", "Live Streaming")
    cam_icon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m22 8-6 4 6 4V8Z"/><rect x="2" y="6" width="14" height="12" rx="2"/></svg>'
    return (
        '<div class="event-card" style="margin-top:1.25rem;max-width:520px;margin-inline:auto;">'
        f'<h3>{esc(platform)}</h3>'
        '<p class="event-meta">Bagi keluarga dan sahabat yang berhalangan hadir langsung, dapat menyaksikan acara secara daring.</p>'
        f'<a href="{esc(url)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm" style="margin-top:0.85rem;">{cam_icon} Tonton Siaran Langsung</a>'
        "</div>"
    )


def build_wishes_html(wishes: list[dict]) -> str:
    return "\n".join(
        '<article class="wish-item">'
        '<div class="wish-head">'
        f'<strong>{esc(w.get("nama", "Tamu"))}</strong>'
        f'<span class="wish-badge">{esc(w.get("kehadiran", "Hadir"))}</span>'
        "</div>"
        f'<p>{esc(w.get("ucapan", ""))}</p>'
        "</article>"
        for w in wishes
    )


def build_landing(site: dict, demos: list[dict]) -> None:
    template = (SRC / "landing.html").read_text(encoding="utf-8")
    wa_text = f"Halo {site['brandName']}, saya mau tanya paket undangan digital."
    wa_url = f"https://wa.me/{site['whatsapp']}?text={quote(wa_text)}"

    arrow_icon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>'
    check_icon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>'

    # Order demos cleanly: 5 Daerah & Adat first, then 5 Modern & Editorial
    order = {
        "demo-songket": 0,
        "demo-jawa": 1,
        "demo-minang": 2,
        "demo-bali": 3,
        "demo-sunda": 4,
        "demo-gazette": 5,
        "demo-cinematic": 6,
        "demo-korean": 7,
        "demo-elegan": 8,
        "demo-sage": 9,
    }
    demos_sorted = sorted(demos, key=lambda d: order.get(d["slug"], 99))

    demo_cards = []
    for demo in demos_sorted:
        slug = demo["slug"]
        cat_label = demo.get("category", "Modern")
        cat_slug = demo.get("categorySlug", "modern")
        demo_cards.append(
            f'<article class="showcase-item" data-category="{esc(cat_slug)}" data-parallax="{"-0.08" if len(demo_cards) % 2 == 0 else "0.08"}" data-parallax-desktop-only="true">'
            f'<a class="showcase-art" href="/{esc(slug)}/?to=Nama+Tamu">'
            f'<img src="{esc(demo.get("coverImage", "/assets/photo-ivory.jpg"))}" alt="Preview tema {esc(demo.get("themeLabel", slug))}" loading="lazy">'
            '<div class="showcase-art-caption">'
            f'<small>{esc(cat_label)}</small>'
            f'<strong>{esc(demo.get("coupleShort", slug))}</strong>'
            "</div>"
            "</a>"
            '<div class="showcase-meta">'
            f'<h3>{esc(demo.get("themeLabel", slug))}</h3>'
            f'<p>{esc(demo.get("themeDescription", ""))}</p>'
            f'<a href="/{esc(slug)}/?to=Nama+Tamu" class="showcase-link">Buka Demo {arrow_icon}</a>'
            "</div>"
            "</article>"
        )

    pkg_cards = []
    for pkg in site.get("packages", []):
        featured = " pricing-col--featured" if pkg.get("highlight") else ""
        tag = f'<span class="pricing-tag">{esc(pkg["badge"])}</span>' if pkg.get("badge") else ""
        features = "\n".join(f"<li>{check_icon}<span>{esc(f)}</span></li>" for f in pkg.get("features", []))
        msg = f"Halo {site['brandName']}, saya tertarik paket *{pkg['name']}* ({pkg['price']})."
        order_url = f"https://wa.me/{site['whatsapp']}?text={quote(msg)}"
        btn_cls = "btn btn-primary" if pkg.get("highlight") else "btn btn-outline"
        pkg_cards.append(
            f'<article class="pricing-col{featured}">'
            '<div class="pricing-head">'
            f'<h3>{esc(pkg.get("name", ""))}</h3>'
            f"{tag}"
            "</div>"
            f'<div class="pricing-price">{esc(pkg.get("price", ""))}</div>'
            f'<ul class="pricing-features">{features}</ul>'
            f'<a href="{esc(order_url)}" target="_blank" rel="noopener" class="{btn_cls}" style="width:100%;">Pilih {esc(pkg.get("name", ""))}</a>'
            "</article>"
        )

    html_out = render_template(
        template,
        {
            "brandName": esc(site["brandName"]),
            "tagline": esc(site["tagline"]),
            "description": esc(site["description"]),
            "domain": esc(site["domain"].rstrip("/")),
            "instagram": esc(site["instagram"]),
            "city": esc(site["city"]),
            "waOrderUrl": esc(wa_url),
            "demosHtml": "\n".join(demo_cards),
            "packagesHtml": "\n".join(pkg_cards),
        },
    )
    (DIST / "index.html").write_text(html_out, encoding="utf-8")


def main() -> None:
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir(parents=True)

    # Copy shared assets
    shutil.copytree(SRC / "assets", DIST / "assets")

    # Copy tools (e.g., WhatsApp link generator)
    tools_src = ROOT / "tools"
    if tools_src.exists():
        shutil.copytree(tools_src, DIST / "tools")

    site = json.loads((SRC / "site.json").read_text(encoding="utf-8"))
    default_template = (SRC / "templates" / "invitation.html").read_text(encoding="utf-8")
    template_cache: dict[str, str] = {"invitation.html": default_template}
    domain = site.get("domain", "https://domainanda.com").rstrip("/")

    demos: list[dict] = []
    client_count = 0

    for data_file in sorted((SRC / "clients").glob("*/data.json")):
        client_dir = data_file.parent
        client = json.loads(data_file.read_text(encoding="utf-8"))
        slug = client.get("slug") or client_dir.name
        out_dir = DIST / slug
        out_dir.mkdir(parents=True, exist_ok=True)

        # Copy optional per-client media (photos / audio)
        for item in client_dir.iterdir():
            if item.name != "data.json":
                dest = out_dir / item.name
                if item.is_dir():
                    shutil.copytree(item, dest)
                else:
                    shutil.copy2(item, dest)

        couple_short = client.get("coupleShort", slug)
        page_title = client.get("pageTitle") or f"Undangan — {couple_short}"
        couple_grid_class = "couple-grid couple-grid--single" if client.get("honoree") else "couple-grid"
        meta_desc = f"{client.get('subtitle', 'Undangan')} {couple_short} | {client.get('eventDateLabel', '')}"
        og_image = abs_url(domain, client.get("ogImage") or client.get("coverImage") or "/assets/photo-ivory.jpg")
        canonical = f"{domain}/{slug}/"

        is_demo = bool(client.get("isDemo"))
        is_event_demo = bool(client.get("isEventDemo"))
        robots_meta = "" if (is_demo or is_event_demo) else '<meta name="robots" content="noindex, nofollow">'

        theme_key = client.get("theme", "elegan-ivory")
        layout_key = client.get("layout") or DEFAULT_LAYOUT.get(theme_key, "editorial-mag")
        font_href = FONT_MAP.get(theme_key, FONT_MAP["elegan-ivory"])

        tpl_name = client.get("template") or "invitation.html"
        if tpl_name not in template_cache:
            tpl_path = SRC / "templates" / tpl_name
            template_cache[tpl_name] = tpl_path.read_text(encoding="utf-8") if tpl_path.exists() else default_template
        inv_template = template_cache[tpl_name]

        rendered = render_template(
            inv_template,
            {
                "robotsMeta": robots_meta,
                "pageTitle": esc(page_title),
                "metaDescription": esc(meta_desc),
                "ogImage": esc(og_image),
                "canonicalUrl": esc(canonical),
                "fontHref": esc(font_href),
                "theme": esc(theme_key),
                "layout": esc(layout_key),
                "monogram": esc(client.get("monogram", "&")),
                "subtitle": esc(client.get("subtitle", "The Wedding of")),
                "coupleShort": esc(couple_short),
                "eventDateLabel": esc(client.get("eventDateLabel", "")),
                "countdownIso": esc(client.get("countdownIso", "")),
                "coverImage": esc(client.get("coverImage") or "/assets/photo-ivory.jpg"),
                "musicUrl": esc(client.get("musicUrl", "")),
                "quoteText": esc(client.get("quoteText", "")),
                "quoteSource": esc(client.get("quoteSource", "")),
                "openingNote": esc(client.get("openingNote", "")),
                "coupleGridClass": esc(couple_grid_class),
                "coupleHtml": build_couple_html(client),
                "eventsHtml": build_events_html(client.get("events", [])),
                "calendarBtn": build_calendar_button(client),
                "liveStreamSection": build_livestream_section(client),
                "storySection": build_story_section(client.get("story", [])),
                "gallerySection": build_gallery_section(client.get("gallery", []), couple_short),
                "giftSection": build_gift_section(client.get("gifts", [])),
                "googleSheetsUrl": esc(client.get("googleSheetsUrl", "")),
                "rsvpWhatsapp": esc(client.get("rsvpWhatsapp") or site.get("whatsapp", "")),
                "slug": esc(slug),
                "initialWishesHtml": build_wishes_html(client.get("initialWishes", [])),
                "brandName": esc(site["brandName"]),
                "groomName": esc(client.get("groom", {}).get("fullName", client.get("honoree", {}).get("fullName", ""))),
                "groomParents": esc(client.get("groom", {}).get("parents", client.get("honoree", {}).get("parents", ""))),
                "groomPhoto": esc(client.get("groom", {}).get("photo", client.get("honoree", {}).get("photo", "")) or client.get("coverImage", "/assets/photo-ivory.jpg")),
                "brideName": esc(client.get("bride", {}).get("fullName", "")),
                "brideParents": esc(client.get("bride", {}).get("parents", "")),
                "bridePhoto": esc(client.get("bride", {}).get("photo", "") or client.get("coverImage", "/assets/photo-ivory.jpg")),
                "primaryVenue": esc(client.get("events", [{}])[0].get("venue", "")),
                "primaryMaps": esc(client.get("events", [{}])[0].get("mapsUrl", "")),
            },
        )
        (out_dir / "index.html").write_text(rendered, encoding="utf-8")
        client_count += 1
        if client.get("isDemo"):
            demos.append(client)

    build_landing(site, demos)

    # GitHub Pages: write .nojekyll and CNAME automatically from site.json domain
    (DIST / ".nojekyll").write_text("", encoding="utf-8")
    hostname = urlparse(domain).hostname
    if hostname and hostname not in ("localhost", "127.0.0.1"):
        (DIST / "CNAME").write_text(hostname + "\n", encoding="utf-8")

    print(f"Build selesai: 1 landing page + {client_count} undangan di {DIST}")


if __name__ == "__main__":
    main()
