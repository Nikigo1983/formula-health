/** Cycle tracker is shown only for explicitly female profile gender (signup / profile). */
export function isProfileFemaleForCycle(gender: string | null | undefined): boolean {
  if (!gender) return false;
  const g = gender.toLowerCase().trim();
  return g === "female" || g === "woman" || g === "женский" || g === "f";
}
