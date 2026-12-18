"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Props = {
  title: string;
  description: ReactNode;
  className?: string;
};

export function AuthPageHeader({ title, description, className }: Props) {
  return (
    <div className={cn("space-y-2", className)}>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-muted">{description}</p>
    </div>
  );
}