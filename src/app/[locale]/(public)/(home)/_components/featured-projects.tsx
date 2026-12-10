import { getApiProjects } from "@/lib/api/endpoints/projects";
import type { GetProjectsResponse, Project } from "@/lib/api/types/projects";
import { getTranslations } from "next-intl/server";
import { HomeSection } from "./home-section";
import { FeaturedProjectsCarousel } from "@/app/[locale]/(public)/(home)/_components/featured-projects-carousel";

export async function FeaturedProjects() {
  const t = await getTranslations("public.home");
  const tc = await getTranslations("public.common");
  let projects: Project[] = [];

  try {
    const res = await getApiProjects({ limit: "10" } as any);
    projects = ((res as unknown as GetProjectsResponse)?.data) || [];
  } catch {
    // Keep empty
  }

  return (
    <HomeSection
      eyebrow={t("projectsEyebrow")}
      title={t("projectsTitle")}
      description={t("projectsDesc")}
      viewAllHref="/projects"
      viewAllLabel={tc("viewAll")}
      emptyText={t("noProjects")}
      isEmpty={projects.length === 0}
      className="bg-white"
    >
      <FeaturedProjectsCarousel projects={projects} />
    </HomeSection>
  );
}
