"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Star, Clock, BookOpen, Users, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type CourseCardCourse = {
  _id?: string;
  id?: string;
  title: string;
  description: string;
  thumbnail: string;
  duration: string;
  level: string;
  lectures?: number;
  lessons?: number;
  isCompleted?: boolean; // Add this
  isPassed?: boolean; // Add this
};

interface CourseCardProps {
  course: CourseCardCourse;
}

const CourseCard = ({ course }: CourseCardProps) => {
  const [isHovered, setIsHovered] = useState(false);

  const courseId = course._id ?? course.id ?? "";
  const lectureCount = course.lectures ?? course.lessons ?? 0;
  const isCompleted = course.isCompleted || course.isPassed || false;

  return (
    <Card
      className={cn(
        "overflow-hidden transition-all duration-300 h-full flex flex-col bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-sm hover:shadow-xl",
        isHovered && "scale-[1.02]"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-video overflow-hidden group">
        <Image
          src={course.thumbnail}
          alt={course.title}
          fill
          sizes="(max-width: 1024px) 100vw, 33vw"
          className={cn(
            "object-cover w-full h-full transition-transform duration-500 group-hover:scale-110",
            isHovered && "scale-110"
          )}
        />
        {isCompleted && (
          <div className="absolute top-3 right-3 bg-green-600 text-white px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-semibold shadow-lg">
            <CheckCircle className="h-4 w-4" />
            Completed
          </div>
        )}
        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/70 to-transparent px-4 py-2">
          <div className="flex items-center text-xs text-white space-x-4">
            <div className="flex items-center">
              <Clock className="h-4 w-4 mr-1" />
              {course.duration}
            </div>
            <div className="flex items-center">
              <BookOpen className="h-4 w-4 mr-1" />
              {lectureCount} lectures
            </div>
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-1" />
              {/* {course.enrolled.toLocaleString()} */}
            </div>
          </div>
        </div>
      </div>

      <CardContent className="flex-1 pt-6 pb-2">
        <div className="flex items-center text-xs text-muted-foreground mb-2 space-x-2">
          <Badge variant="outline" className="mr-1 px-2 py-0.5 rounded-full uppercase tracking-wide text-xs dark:text-zinc-200 dark:border-zinc-600">
            {course.level}
          </Badge>
          <div className="flex items-center">
            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400 mr-1" />
            {/* <span className="font-semibold dark:text-zinc-100">{course.rating.toFixed(1)}</span> */}
            <span className="mx-1 dark:text-zinc-400">·</span>
            {/* <span className="dark:text-zinc-400">({course.ratingCount.toLocaleString()})</span> */}
          </div>
        </div>

        <Link href={`/courses/${courseId}`}>
          <h3 className="font-semibold text-lg mb-1 line-clamp-2 hover:text-primary transition-colors text-gray-900 dark:text-zinc-100">
            {course.title}
          </h3>
        </Link>

        <p className="text-sm text-gray-600 dark:text-zinc-400 line-clamp-2 mb-3">
          {course.description}
        </p>
      </CardContent>

      <CardFooter className="border-t pt-4 flex justify-center items-center bg-gray-50 dark:bg-zinc-800 border-gray-200 dark:border-zinc-700">
        {isCompleted ? (
          <Button 
            variant="outline" 
            asChild 
            className="rounded-full px-6 py-2 font-semibold shadow-sm hover:shadow-md transition dark:bg-zinc-700 dark:text-zinc-100 border-green-600 text-green-600 hover:bg-green-50 dark:hover:bg-green-950"
          >
            <Link href={`/courses/${courseId}`}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Course Completed
            </Link>
          </Button>
        ) : (
          <Button asChild className="rounded-full px-6 py-2 font-semibold shadow-sm hover:shadow-md transition dark:bg-zinc-700 dark:text-zinc-100">
            <Link href={`/courses/${courseId}`}>
              Start Course
            </Link>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default CourseCard;