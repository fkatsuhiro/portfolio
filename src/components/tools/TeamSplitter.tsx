import { useState } from "react";
import { X } from "lucide-react";
import { useTranslations, type Lang } from "../../i18n/ui";
import { splitIntoTeams, MAX_TEAMS, MIN_TEAMS } from "../../lib/teams";

interface Member {
  id: number;
  name: string;
}

export default function TeamSplitter({ lang = "ja" }: { lang?: Lang }) {
  const t = useTranslations(lang);
  const [teamCount, setTeamCount] = useState(MIN_TEAMS);
  const [members, setMembers] = useState<Member[]>([]);
  const [draft, setDraft] = useState("");
  const [teams, setTeams] = useState<string[][] | null>(null);

  function addMember(e: { preventDefault: () => void }) {
    e.preventDefault();
    const name = draft.trim();
    if (!name) return;
    setMembers((prev) => [...prev, { id: (prev.at(-1)?.id ?? 0) + 1, name }]);
    setDraft("");
    setTeams(null);
  }

  return (
    <div className="max-w-2xl mx-auto">
      <label className="mb-4 flex items-center gap-2 text-sm font-bold">
        {t("tools.team.count")}
        <select
          value={teamCount}
          onChange={(e) => {
            setTeamCount(Number(e.target.value));
            setTeams(null);
          }}
          className="ink-input px-3 py-1"
        >
          {Array.from(
            { length: MAX_TEAMS - MIN_TEAMS + 1 },
            (_, i) => i + MIN_TEAMS,
          ).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>

      <form onSubmit={addMember} className="mb-4 flex gap-2">
        <input
          value={draft}
          maxLength={20}
          onChange={(e) => setDraft(e.target.value)}
          aria-label={t("tools.team.memberName")}
          placeholder={t("tools.team.memberName")}
          className="ink-input min-w-0 flex-1 px-3 py-1.5 text-sm"
        />
        <button type="submit" className="ink-btn">
          {t("tools.team.add")}
        </button>
      </form>

      <ul className="mb-4 flex flex-wrap gap-2">
        {members.map((member) => (
          <li
            key={member.id}
            className="flex items-center gap-1 rounded-full border-2 border-gray-900 py-0.5 pl-3 pr-1 text-sm font-bold dark:border-gray-200"
          >
            {member.name}
            <button
              type="button"
              aria-label={t("tools.team.remove").replace("{name}", member.name)}
              onClick={() => {
                setMembers((prev) => prev.filter((m) => m.id !== member.id));
                setTeams(null);
              }}
              className="rounded-full p-1 hover:bg-amber-300 hover:text-gray-900"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        disabled={members.length < teamCount}
        onClick={() =>
          setTeams(
            splitIntoTeams(
              members.map((m) => m.name),
              teamCount,
            ),
          )
        }
        className="ink-btn"
      >
        {t("tools.team.split")}
      </button>
      {members.length < teamCount && (
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          {t("tools.team.needMore").replace("{n}", String(teamCount))}
        </p>
      )}

      <div role="status" className="mt-8 grid gap-6 sm:grid-cols-2">
        {teams?.map((team, i) => (
          <section key={i} className="ink-card p-5" data-testid="team">
            <h2 className="mb-2 text-lg font-black">
              {t("tools.team.label").replace("{n}", String(i + 1))}
            </h2>
            <ul className="space-y-1 text-sm">
              {team.map((name, j) => (
                <li key={j}>{name}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
