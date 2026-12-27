import Link from "next/link";
import { about } from "@/lib/about";

export default function PathList({ detail = false }: { detail?: boolean }) {
  return (
    <ul className="pt">
      {about.experience.map((e) => {
        const now = e.period.endsWith("now");
        return (
          <li key={e.role + e.period} className="rv">
            <Link className="pt-row" href={e.href} data-cur="Open the case">
              <span className="pt-org">{e.company}</span>
              <span className="pt-role">{e.role}</span>
              <span className="pt-line">{detail ? e.points.join(" ") : e.points[0]}</span>
              <span className={`tag pt-tag${now ? " now" : ""}`}>{e.period.replace(" – ", now ? " · " : " to ")}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
