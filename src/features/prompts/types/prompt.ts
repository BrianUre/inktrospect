import type { Database } from "@/types/database";

type Language = Database["public"]["Enums"]["language"];

interface CategoryInterface {
  id: number;
  slug: string;
  name: string;
}

interface TagInterface {
  id: number;
  name: string;
}

interface PromptInterface {
  id: number;
  content: string;
  category: CategoryInterface;
  tags: TagInterface[];
}

interface PromptFiltersInterface {
  language: Language;
  categoryId: number | null;
  tagId: number | null;
}

export type {
  CategoryInterface,
  Language,
  PromptFiltersInterface,
  PromptInterface,
  TagInterface,
};
