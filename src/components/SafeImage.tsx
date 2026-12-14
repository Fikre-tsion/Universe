"use client";

import { useState } from "react";
import { BookOpen, Laptop, Store, Utensils, Wrench } from "lucide-react";

const CATEGORY_ICONS: Record<string, typeof Store> = {
  Food: Utensils,
  "Books & Supplies": BookOpen,
  Electronics: Laptop,
  Services: Wrench,
};

export default function SafeImage({
  src,
  category,
  className = "h-full w-full object-cover",
  iconSize = 32,
}: {
  src?: string | null;
  category?: string;
  className?: string;
  iconSize?: number;
}) {
  const [failed, setFailed] = useState(false);
  const Icon = (category && CATEGORY_ICONS[category]) || Store;

  if (!src || failed) {
    return (
      <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-tint via-cream to-gold-tint">
        <Icon size={iconSize} className="text-brand/80" aria-hidden />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
