interface CategoryThemeInterface {
  color: string;
  iconPath: string;
}

const DEFAULT_THEME: CategoryThemeInterface = {
  color: "#4e6da3",
  iconPath: "/inkies/default.svg",
};

const CATEGORY_THEMES: Record<string, CategoryThemeInterface> = {
  relationships: { color: "#d17176", iconPath: "/inkies/relationships.svg" },
  goals: { color: "#4d89b0", iconPath: "/inkies/goals.svg" },
  values: { color: "#66ad8e", iconPath: "/inkies/values.svg" },
  work: { color: "#4d89b0", iconPath: "/inkies/work.svg" },
  present: { color: "#a273b3", iconPath: "/inkies/present.svg" },
  introspection: { color: "#c78842", iconPath: "/inkies/introspection.svg" },
};

function getCategoryTheme(slug: string | null): CategoryThemeInterface {
  if (slug === null) {
    return DEFAULT_THEME;
  }

  return CATEGORY_THEMES[slug] ?? DEFAULT_THEME;
}

export { getCategoryTheme };
export type { CategoryThemeInterface };
