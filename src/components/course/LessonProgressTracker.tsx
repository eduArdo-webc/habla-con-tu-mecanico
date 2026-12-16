"use client";

import { useEffect } from "react";
import { progressRepository } from "@/lib/storage/progress";

export function LessonProgressTracker({ slug }: { slug: string }) {
  useEffect(() => {
    progressRepository.setCurrentLesson(slug);
  }, [slug]);

  return null;
}
