import Image from "next/image";
import type { ReactElement } from "react";

import { cn } from "@/utils/cn";

import { getCategoryTheme } from "../utils/category-theme";

interface InkieProps {
  categorySlug: string | null;
  className?: string;
}

/** The Inktrospect mascot, colored for the category it represents. */
function Inkie({ categorySlug, className }: InkieProps): ReactElement {
  const { iconPath } = getCategoryTheme(categorySlug);

  return (
    <Image
      src={iconPath}
      alt=""
      width={252}
      height={180}
      // These are tiny hand-made SVGs; the image optimizer would only rasterize them.
      unoptimized
      className={cn("aspect-[7/5] h-auto", className)}
    />
  );
}

export { Inkie };
