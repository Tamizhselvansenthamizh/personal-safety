export type Guardian = {
  id: string;
  name: string;
  role: string;
  phone: string;
  primary?: boolean;
};

const KEY = "sentinel.guardians.v1";

const seed: Guardian[] = [
  { id: "1", name: "Marcus Hill", role: "Father", phone: "", primary: true },
  { id: "2", name: "Sarah Jenkins", role: "Best friend", phone: "" },
];

export function getGuardians(): Guardian[] {
  if (typeof window === "undefined") return seed;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed;
    return JSON.parse(raw) as Guardian[];
  } catch {
    return seed;
  }
}

export function saveGuardians(list: Guardian[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("sentinel:guardians"));
}

export function getPrimary(): Guardian | undefined {
  const list = getGuardians();
  return list.find((g) => g.primary && g.phone) ?? list.find((g) => g.phone);
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
