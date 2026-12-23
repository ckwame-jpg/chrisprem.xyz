import type { Contributions as Data } from "@/lib/os/github";

function level(count: number): string | undefined {
  if (count === 0) return undefined;
  if (count < 3) return "l1";
  if (count < 6) return "l2";
  if (count < 9) return "l3";
  return "l4";
}

export default function Contributions({ data }: { data: Data }) {
  return (
    <div className="contributions">
      <p>{data.total.toLocaleString("en-US")} contributions on GitHub in the last 12 months.</p>
      <div className="heat" role="img" aria-label="Grid of GitHub contributions per day, most recent on the right">
        {data.days.map((day) => (
          <i key={day.date} className={level(day.count)} title={`${day.date}: ${day.count}`} />
        ))}
      </div>
    </div>
  );
}
