from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from textwrap import wrap

PAGE_W = 612
PAGE_H = 792
MARGIN_X = 56
TOP_Y = 700
BOTTOM_Y = 72

NAVY = (0.008, 0.161, 0.286)  # #022949
ORANGE = (0.988, 0.435, 0.157)  # #fc6f28
BLACK = (0.09, 0.10, 0.12)
MUTED = (0.38, 0.41, 0.46)


def esc(text: str) -> str:
    return text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


@dataclass
class Page:
    commands: list[str]


class StyledPDFBuilder:
    def __init__(self) -> None:
        self.pages: list[Page] = []
        self.y = TOP_Y
        self.page = self._new_page()

    def _new_page(self) -> Page:
        page = Page(commands=[])
        self.pages.append(page)

        # Background header strip and accent line
        page.commands.append(f"{NAVY[0]} {NAVY[1]} {NAVY[2]} rg")
        page.commands.append(f"0 {PAGE_H - 86} {PAGE_W} 86 re f")
        page.commands.append(f"{ORANGE[0]} {ORANGE[1]} {ORANGE[2]} rg")
        page.commands.append(f"0 {PAGE_H - 90} {PAGE_W} 4 re f")

        # Footer rule
        page.commands.append("0.90 0.91 0.93 RG")
        page.commands.append(f"{MARGIN_X} 60 m {PAGE_W - MARGIN_X} 60 l S")

        # Header title on each page
        self._text(
            x=MARGIN_X,
            y=PAGE_H - 55,
            text="Boston Solar Questionnaire - Website Team Handoff",
            size=12,
            font="F2",
            color=(1, 1, 1),
            target=page,
        )

        self.y = TOP_Y
        return page

    def _ensure(self, needed: float) -> None:
        if self.y - needed < BOTTOM_Y:
            self.page = self._new_page()

    def _text(
        self,
        x: float,
        y: float,
        text: str,
        size: int,
        font: str,
        color: tuple[float, float, float],
        target: Page | None = None,
    ) -> None:
        tgt = target or self.page
        r, g, b = color
        tgt.commands.append(
            f"BT /{font} {size} Tf {r:.3f} {g:.3f} {b:.3f} rg 1 0 0 1 {x:.1f} {y:.1f} Tm ({esc(text)}) Tj ET"
        )

    def _wrap_width(self, size: int, width: float) -> int:
        # Heuristic for Helvetica average char width
        avg_char = size * 0.52
        return max(25, int(width / avg_char))

    def title(self, text: str, subtitle: str) -> None:
        self._ensure(120)
        self._text(MARGIN_X, self.y, text, 24, "F2", NAVY)
        self.y -= 30
        self._text(MARGIN_X, self.y, subtitle, 12, "F1", MUTED)
        self.y -= 24

        # Highlight bar
        self.page.commands.append(f"{ORANGE[0]} {ORANGE[1]} {ORANGE[2]} rg")
        self.page.commands.append(f"{MARGIN_X} {self.y} 220 3 re f")
        self.y -= 26

    def section(self, heading: str) -> None:
        self._ensure(42)
        self._text(MARGIN_X, self.y, heading, 15, "F2", NAVY)
        self.y -= 12
        self.page.commands.append("0.90 0.91 0.93 RG")
        self.page.commands.append(f"{MARGIN_X} {self.y} m {PAGE_W - MARGIN_X} {self.y} l S")
        self.y -= 18

    def paragraph(self, text: str, size: int = 11, color: tuple[float, float, float] = BLACK) -> None:
        max_chars = self._wrap_width(size, PAGE_W - (MARGIN_X * 2))
        lines = wrap(text, max_chars)
        line_h = size * 1.35
        self._ensure((len(lines) * line_h) + 6)
        for line in lines:
            self._text(MARGIN_X, self.y, line, size, "F1", color)
            self.y -= line_h
        self.y -= 4

    def bullet(self, text: str, size: int = 11) -> None:
        max_chars = self._wrap_width(size, PAGE_W - (MARGIN_X * 2) - 18)
        lines = wrap(text, max_chars)
        line_h = size * 1.35
        self._ensure((len(lines) * line_h) + 4)
        for i, line in enumerate(lines):
            prefix = "- " if i == 0 else "  "
            self._text(MARGIN_X, self.y, f"{prefix}{line}", size, "F1", BLACK)
            self.y -= line_h
        self.y -= 2

    def key_value(self, label: str, value: str, size: int = 11) -> None:
        self._ensure(20)
        self._text(MARGIN_X, self.y, f"{label}:", size, "F2", BLACK)
        self._text(MARGIN_X + 120, self.y, value, size, "F1", BLACK)
        self.y -= (size * 1.4)

    def export(self, path: Path) -> None:
        objects: list[bytes] = []

        def add_obj(content: str | bytes) -> int:
            data = content.encode("latin-1") if isinstance(content, str) else content
            objects.append(data)
            return len(objects)

        f_regular = add_obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
        f_bold = add_obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>")

        page_ids: list[int] = []

        for i, page in enumerate(self.pages, start=1):
            # Footer page number
            self._text(
                x=PAGE_W - MARGIN_X,
                y=40,
                text=f"Page {i}",
                size=10,
                font="F1",
                color=MUTED,
                target=page,
            )

            stream = "\n".join(page.commands).encode("latin-1")
            content_id = add_obj(
                b"<< /Length " + str(len(stream)).encode("ascii") + b" >>\nstream\n" + stream + b"\nendstream"
            )

            page_id = add_obj(
                f"<< /Type /Page /Parent {{PAGES}} 0 R /MediaBox [0 0 {PAGE_W} {PAGE_H}] "
                f"/Resources << /Font << /F1 {f_regular} 0 R /F2 {f_bold} 0 R >> >> "
                f"/Contents {content_id} 0 R >>"
            )
            page_ids.append(page_id)

        kids = " ".join(f"{pid} 0 R" for pid in page_ids)
        pages_id = add_obj(f"<< /Type /Pages /Kids [{kids}] /Count {len(page_ids)} >>")
        catalog_id = add_obj(f"<< /Type /Catalog /Pages {pages_id} 0 R >>")

        # Patch parent refs for pages
        for pid in page_ids:
            page_obj = objects[pid - 1].decode("latin-1").replace("{PAGES}", str(pages_id))
            objects[pid - 1] = page_obj.encode("latin-1")

        # Write final PDF
        pdf = bytearray()
        pdf.extend(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
        offsets = [0]
        for i, obj in enumerate(objects, start=1):
            offsets.append(len(pdf))
            pdf.extend(f"{i} 0 obj\n".encode("ascii"))
            pdf.extend(obj)
            pdf.extend(b"\nendobj\n")

        xref_pos = len(pdf)
        pdf.extend(f"xref\n0 {len(objects)+1}\n".encode("ascii"))
        pdf.extend(b"0000000000 65535 f \n")
        for off in offsets[1:]:
            pdf.extend(f"{off:010d} 00000 n \n".encode("ascii"))

        pdf.extend(
            (
                f"trailer\n<< /Size {len(objects)+1} /Root {catalog_id} 0 R >>\n"
                f"startxref\n{xref_pos}\n%%EOF\n"
            ).encode("ascii")
        )

        path.write_bytes(pdf)


def build() -> None:
    b = StyledPDFBuilder()

    b.title(
        "Website Handoff Spec",
        "Solar Consultation Questionnaire | Boston Solar",
    )

    b.section("1) Deliverable Summary")
    b.bullet("This project is a Next.js + TypeScript questionnaire frontend (not static HTML files).")
    b.bullet("Current submit behavior is placeholder-only: console log + success UI, with no production routing yet.")

    b.section("2) Recommended Deployment Path")
    b.bullet("Preferred: deploy this app as a standalone Next.js deployment and link to it from outreach emails.")
    b.bullet("If the main site is not React/Next.js (for example Wix/Squarespace), host this on a subdomain.")
    b.bullet("If the existing website is already Next.js, the team can integrate this directly as a route.")

    b.section("3) Required Production Wiring")
    b.paragraph("To launch safely, website team must add backend/API routing for submission destination.")
    b.bullet("Create POST endpoint (example: /api/solar-consultation).")
    b.bullet("Validate payload server-side.")
    b.bullet("Send data to CRM/database/workflow destination.")
    b.bullet("Trigger internal notification email.")
    b.bullet("Return success/failure response consumed by frontend.")

    b.section("4) Environment / Security")
    b.key_value("Google key", "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY")
    b.bullet("Restrict API key by domain and required APIs only (Maps JavaScript + Places).")
    b.bullet("No calendar integration should be introduced.")

    b.section("5) Submission Payload (Key Fields)")
    b.paragraph("The frontend submits all answers including address mode, usage changes, finance selections, and preferred meeting windows.")
    b.bullet("Contact / property: addressMode, streetAddress fields, phone, ownsProperty.")
    b.bullet("Energy profile: averageMonthlyBill, usageChanges, usageChangesOther.")
    b.bullet("Commercial preference: financePreference with Not sure treated as exclusive.")
    b.bullet("Attribution + scheduling: hearAboutUs, referral/other details, bestDays, bestTimeWindow.")

    b.section("6) QA Checklist Before Launch")
    b.bullet("Mobile QA at 360-430 px widths with real device testing.")
    b.bullet("Validation confirms required fields and blocks invalid progression/submission.")
    b.bullet("Step 9 Other value persists and appears in review/submit payload.")
    b.bullet("Submission creates a real record in destination system.")
    b.bullet("Internal notification delivery verified.")
    b.bullet("Email campaign link opens this page directly.")

    b.section("7) What Website Team Should Do")
    b.paragraph("Use this project as the frontend source of truth. Keep the UX as implemented. Primary implementation task is backend/API integration for production submission routing and storage.")

    out = Path("BostonSolar_Website_Handoff_Spec.pdf")
    b.export(out)


if __name__ == "__main__":
    build()
