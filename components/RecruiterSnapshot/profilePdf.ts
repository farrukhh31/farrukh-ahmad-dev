import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { Project } from "@/components/Projects/Projects-s";
export async function profilePdf(
  role: string,
  job: string,
  summary: string,
  skills: string[],
  project: Project,
  email: string,
  match: string[],
) {
  const doc = await PDFDocument.create(),
    page = doc.addPage([595, 842]);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold),
    plain = await doc.embedFont(StandardFonts.Helvetica);
  const white = rgb(1, 1, 1),
    ink = rgb(0.1, 0.09, 0.14),
    accent = rgb(0.73, 0.23, 0.08);
  page.drawRectangle({ x: 0, y: 660, width: 595, height: 182, color: ink });
  let y = 790;
  function line(text: string, size = 12, font = plain, color = ink) {
    let str = "";
    for (const word of text
      .normalize("NFC")
      .replace(/[^ -~À-ÿ]/g, " ")
      .split(/\s+/)) {
      if (font.widthOfTextAtSize(str + word, size) > 485) {
        page.drawText(str, { x: 48, y, font, size, color });
        str = "";
        y -= size + 6;
      }
      str += word + " ";
    }
    page.drawText(str, { x: 48, y, font, size, color });
    y -= size + 6;
  }
  function label(s: string) {
    y -= 19;
    line(s.toUpperCase(), 10, bold, accent);
    y -= 5;
  }
  line(
    "REDSHIFT    /    " + role.toUpperCase() + "    /    RECRUITER BRIEF",
    11,
    bold,
    rgb(1, 0.61, 0.39),
  );
  y -= 26;
  line("Farrukh Ahmad", 34, bold, white);
  line(
    "BS Computer Science   /   NED University   /   Karachi, Pakistan",
    12,
    plain,
    white,
  );
  y = 646;
  label("01   Experience");
  line(job, 16, bold);
  line(summary);
  label("02   Selected work");
  line(project.title, 15, bold);
  line(project.description);
  line(project.technologies.slice(0, 8).join("  /  "), 10, bold);
  label("03   Role toolkit");
  line(skills.slice(0, 14).join("  /  "));
  if (match.length) {
    label("04   Requested skills found in portfolio");
    line(match.slice(0, 12).join(", "));
  }
  y = 92;
  line(email, 13, bold);
  line("github.com/farrukhh31   /   farrukh-ahmad-dev.vercel.app", 11);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([new Uint8Array(await doc.save())], { type: "application/pdf" }),
  );
  link.download = "Farrukh-" + role.replaceAll(" ", "-") + ".pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
