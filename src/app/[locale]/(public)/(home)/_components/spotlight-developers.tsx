import { getApiProjects } from "@/lib/api/endpoints/projects";
import type { GetProjectsResponse, Project } from "@/lib/api/types/projects";
import { getTranslations } from "next-intl/server";
import { HomeSection } from "./home-section";
import {
  SpotlightDeveloperSlider,
  type SpotlightDeveloper,
} from "./spotlight-developer-slider";

const MAX_DEVELOPERS = 6;
const MAX_PROJECTS_PER_DEV = 3;

function groupByDeveloper(projects: Project[]): SpotlightDeveloper[] {
  const map = new Map<string, Project[]>();
  for (const p of projects) {
    const name = p.developer?.trim();
    if (!name) continue;
    map.set(name, [...(map.get(name) ?? []), p]);
  }
  return [...map.entries()]
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, MAX_DEVELOPERS)
    .map(([name, list]) => ({ name, projects: list.slice(0, MAX_PROJECTS_PER_DEV) }));
}

export async function SpotlightDevelopers() {
  const t = await getTranslations("public.home");
  const tc = await getTranslations("public.common");
  let developers: SpotlightDeveloper[] = [];

  try {
    const res = await getApiProjects({ limit: "50" } as any);
    developers = groupByDeveloper(((res as unknown as GetProjectsResponse)?.data) || []);
  } catch {
    // Keep empty
  }

  if (developers.length === 0) return null;

  return (
    <HomeSection
      eyebrow={t("spotlightEyebrow")}
      title={t("spotlightTitle")}
      description={t("spotlightDesc")}
      viewAllHref="/projects"
      viewAllLabel={tc("viewAll")}
      className="bg-surface-muted/30"
    >
      <SpotlightDeveloperSlider developers={developers} />
    </HomeSection>
  );
}
