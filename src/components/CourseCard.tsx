import React from "react";
import { sanitize } from "@/utils/sanitize";
import GlassCard from "@/components/ui/GlassCard";
import CourseTile from "@/components/CourseTile";

type Course = {
  id: number | string;
  title: string;
  difficulty: string;
  description: string;
  progress?: number; // 0-100
  color?: string;
  topic?: string;
  moduleCount?: number;
  slug?: string;
  filterDifficulty?: string;
};

interface CourseCardProps {
  course: Course;
}

const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  return (
    <GlassCard className="rounded-lg overflow-hidden">
      <CourseTile
        course={{
          title: course.title,
          topic: course.topic,
          difficulty: course.difficulty,
          color: course.color,
          moduleCount: course.moduleCount,
          filterDifficulty: course.filterDifficulty,
        }}
      />
      <div className="p-6">
        <h3 className="font-mono text-lg font-semibold mb-2">{sanitize(course.title)}</h3>
        <span className="px-2 py-1 rounded text-xs font-mono bg-primary/20 text-primary mb-2 inline-block">
          {sanitize(course.difficulty)}
        </span>
        <p className="text-sm text-muted-foreground mb-4">{sanitize(course.description)}</p>
        {course.progress !== undefined && (
          <div className="w-full bg-secondary h-2 rounded">
            <div
              className="bg-accent h-2 rounded"
              style={{ width: `${course.progress}%` }}
            />
          </div>
        )}
      </div>
    </GlassCard>
  );
};

export default CourseCard;
