import type { Messages } from "@/messages";
import type { Profile } from "@/types/database";
import { isProfileFemaleForCycle } from "@/lib/cycle-tracker-access";

export type MobileNavIconId = "home" | "documents" | "analyses" | "checkups" | "more";

export type MobileNavTab = {
  href: string;
  label: string;
  iconId: MobileNavIconId;
};

export type DashboardMoreLink = {
  href: string;
  label: string;
};

export function buildDashboardNavigation(dictionary: Messages, profile: Profile | null) {
  const female = isProfileFemaleForCycle(profile?.gender);

  const desktopNavItems = [
    { href: "/dashboard", label: dictionary.dashboard.nav.dashboard },
    { href: "/dashboard/profile", label: dictionary.dashboard.nav.profile },
    { href: "/dashboard/documents", label: dictionary.dashboard.nav.documents },
    { href: "/dashboard/analyses", label: dictionary.dashboard.nav.analyses },
    { href: "/dashboard/checkups", label: dictionary.dashboard.nav.checkups },
    { href: "/dashboard/blood-pressure", label: dictionary.dashboard.nav.bloodPressure },
    ...(female ? [{ href: "/dashboard/cycle-tracker", label: dictionary.dashboard.nav.cycleTracker }] : []),
  ];

  const mobileTabs: MobileNavTab[] = [
    { href: "/dashboard", label: dictionary.dashboard.mobileNav.home, iconId: "home" },
    { href: "/dashboard/documents", label: dictionary.dashboard.mobileNav.upload, iconId: "documents" },
    { href: "/dashboard/analyses", label: dictionary.dashboard.mobileNav.analyses, iconId: "analyses" },
    { href: "/dashboard/checkups", label: dictionary.dashboard.mobileNav.checkups, iconId: "checkups" },
    { href: "/dashboard/more", label: dictionary.dashboard.mobileNav.more, iconId: "more" },
  ];

  const moreLinks: DashboardMoreLink[] = [
    { href: "/dashboard/blood-pressure", label: dictionary.dashboard.nav.bloodPressure },
    { href: "/dashboard/profile", label: dictionary.dashboard.nav.profile },
  ];
  if (female) {
    moreLinks.push({ href: "/dashboard/cycle-tracker", label: dictionary.dashboard.nav.cycleTracker });
  }

  const moreRoutePrefixes = ["/dashboard/more", "/dashboard/blood-pressure", "/dashboard/profile", ...(female ? ["/dashboard/cycle-tracker"] : [])];

  return { desktopNavItems, mobileTabs, moreLinks, moreRoutePrefixes };
}

export function isMobileBottomTabActive(
  pathname: string,
  tab: MobileNavTab,
  moreRoutePrefixes: string[],
): boolean {
  if (tab.iconId === "more") {
    return moreRoutePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  }
  if (tab.href === "/dashboard") {
    return pathname === "/dashboard";
  }
  return pathname === tab.href || pathname.startsWith(`${tab.href}/`);
}
