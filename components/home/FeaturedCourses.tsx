"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import CourseCard from "@/components/courses/CourseCard";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function FeaturedCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedCourses();
  }, []);

  const fetchFeaturedCourses = async () => {
    try {
      // Fetch only published trainings, limit to 6 for featured section
      const response = await fetch("/api/trainings?status=Published&limit=6");
      const data = await response.json();
      setCourses(data.trainings || []);
    } catch (error) {
      console.error("Failed to fetch courses:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
              Featured Training Programs
            </h2>
            <p className="text-muted-foreground">
              Explore our most popular employee training courses
            </p>
          </div>
          <Link href="/courses">
            <Button variant="outline">View All</Button>
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No training programs available yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {courses.map((course: any, index: number) => (
              <div
                key={course._id}
                className="animate-in fade-in-50 slide-in-from-bottom-4"
                style={{
                  animationDelay: `${index * 100}ms`,
                  animationFillMode: "backwards",
                }}
              >
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
