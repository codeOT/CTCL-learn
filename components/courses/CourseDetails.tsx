"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Clock,
  PlayCircle,
  BookOpen,
  Award,
  CheckCircle2,
  ArrowLeft,
  FileText,
  Users,
  Star,
  Building2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Lesson {
  title: string;
  duration: string;
  preview: boolean;
  _id: string;
}

interface Curriculum {
  title: string;
  lessons: Lesson[];
  _id: string;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

interface Training {
  _id: string;
  title: string;
  slug?: string;
  description: string;
  department: string;
  category: string;
  level: string;
  duration: string;
  lectures: number;
  thumbnail: string;
  videoUrl?: string;
  pdfUrl?: string;
  mandatory: boolean;
  status: string;
  rating?: number;
  ratingCount?: number;
  enrolled?: number;
  instructor?: {
    name: string;
    avatar: string;
    bio: string;
  };
  features?: string[];
  curriculum?: Curriculum[];
  tags?: string[];
  quiz?: QuizQuestion[];
  createdAt: string | Date;
  updatedAt: string | Date;
}

interface CourseDetailsProps {
  course: Training;
}

const CourseDetails = ({ course }: CourseDetailsProps) => {
  const [activeTab, setActiveTab] = useState("overview");

  const rating = course.rating ?? 0;
  const ratingCount = course.ratingCount ?? 0;
  const enrolled = course.enrolled ?? 0;

  return (
    <div className="container mx-auto px-4 md:px-8 py-8">
      <Link
        href="/courses"
        className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to courses
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Course Title and Info */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="outline" className="uppercase">
                {course.level}
              </Badge>
              <Badge variant="secondary">
                {course.category}
              </Badge>
              {course.mandatory && (
                <Badge className="bg-red-100 text-red-800 hover:bg-red-200">
                  <Award className="h-3 w-3 mr-1" />
                  Required
                </Badge>
              )}
            </div>
            
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              {course.title}
            </h1>
            
            <p className="text-lg text-muted-foreground mb-4">
              {course.description}
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <div className="flex items-center">
                <Building2 className="h-4 w-4 mr-1" />
                <span>{course.department}</span>
              </div>

              <div className="flex items-center">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-1" />
                <span className="font-semibold">{rating}</span>
                {ratingCount > 0 && (
                  <>
                    <span className="mx-1 text-muted-foreground">·</span>
                    <span className="text-muted-foreground">
                      ({ratingCount.toLocaleString()} ratings)
                    </span>
                  </>
                )}
              </div>

              {enrolled > 0 && (
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-1" />
                  <span>{enrolled.toLocaleString()} enrolled</span>
                </div>
              )}

              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                <span>{course.duration}</span>
              </div>

              <div className="flex items-center">
                <BookOpen className="h-4 w-4 mr-1" />
                <span>{course.lectures} lectures</span>
              </div>
            </div>
          </div>

          {/* Tabs Navigation */}
          <Tabs
            defaultValue="overview"
            className="mb-12"
            onValueChange={setActiveTab}
          >
            <TabsList className="grid grid-cols-3 mb-8">
              <TabsTrigger value="overview">Overview</TabsTrigger>
          
           
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-8">
              {course.features && course.features.length > 0 && (
                <div>
                  <h2 className="text-2xl font-semibold mb-4">
                    What You&apos;ll Learn
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {course.features.map((feature, index) => (
                      <div key={index} className="flex items-start">
                        <CheckCircle2 className="h-5 w-5 mr-3 text-green-600 flex-shrink-0 mt-0.5" />
                        <p>{feature}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {course.tags && course.tags.length > 0 && (
                <div>
                  <h2 className="text-2xl font-semibold mb-4">
                    Topics Covered
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {course.tags.map((tag, index) => (
                      <Badge key={index} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {course.quiz && course.quiz.length > 0 && (
                <div>
                  <h2 className="text-2xl font-semibold mb-4">
                    Assessment & Certification
                  </h2>
                  <div className="bg-muted/50 rounded-lg p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Total Questions:</span>
                      <span className="font-medium">{course.quiz.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Certificate:</span>
                      <span className="font-medium flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        Upon completion
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {course.mandatory && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-6">
                  <div className="flex items-start gap-3">
                    <Award className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-1">
                        Required Training
                      </h3>
                      <p className="text-sm text-amber-800 dark:text-amber-200">
                        This training is mandatory for all employees in the {course.department} department. 
                        Please complete it within the specified timeframe.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Curriculum Tab */}
            <TabsContent value="curriculum">
              {course.curriculum && course.curriculum.length > 0 ? (
                <div className="space-y-4">
                  <h2 className="text-2xl font-semibold mb-4">Course Content</h2>
                  <p className="text-muted-foreground mb-6">
                    {course.curriculum.length} modules • {course.lectures} lectures • {course.duration} total length
                  </p>
                  {course.curriculum.map((module, index) => (
                    <div key={module._id} className="border rounded-lg overflow-hidden">
                      <div className="bg-muted/50 p-4">
                        <h3 className="font-semibold text-lg">
                          Module {index + 1}: {module.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {module.lessons.length} lessons
                        </p>
                      </div>
                      <ul className="divide-y">
                        {module.lessons.map((lesson) => (
                          <li key={lesson._id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                            <div className="flex items-center gap-3">
                              <PlayCircle className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm">{lesson.title}</span>
                              {lesson.preview && (
                                <Badge variant="secondary" className="text-xs">
                                  Preview
                                </Badge>
                              )}
                            </div>
                            <span className="text-sm text-muted-foreground">{lesson.duration}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Course curriculum will be available soon.</p>
                </div>
              )}
            </TabsContent>

            {/* Instructor Tab */}
            {/* <TabsContent value="instructor">
              <div className="flex flex-col md:flex-row items-start gap-6">
                <img
                  src={course.instructor.avatar}
                  alt={course.instructor.name}
                  className="w-24 h-24 rounded-full object-cover"
                />
                <div className="flex-1">
                  <h2 className="text-2xl font-semibold mb-2">
                    {course.instructor.name}
                  </h2>
                  <p className="text-muted-foreground mb-4">
                    {course.department}
                  </p>
                  <p className="text-muted-foreground">
                    {course.instructor.bio}
                  </p>
                </div>
              </div>
            </TabsContent> */}
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <Card className="overflow-hidden">
              <div className="relative aspect-video overflow-hidden">
                <Image
                  src={course.thumbnail}
                  alt={course.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover w-full h-full"
                />
              </div>

              <CardContent className="p-6">
                <Button className="w-full mb-6" size="lg" asChild>
                  <Link href={`/courses/player?id=${course._id}`}>
                    {course.mandatory ? 'Start Required Training' : 'Start Learning'}
                  </Link>
                </Button>

                <div className="space-y-4">
                  <h3 className="font-medium">This training includes:</h3>
                  <ul className="space-y-3">
                    <li className="flex items-center">
                      <Clock className="h-4 w-4 mr-3 flex-shrink-0 text-primary" />
                      <span className="text-sm">{course.duration} of content</span>
                    </li>
                    <li className="flex items-center">
                      <BookOpen className="h-4 w-4 mr-3 flex-shrink-0 text-primary" />
                      <span className="text-sm">{course.lectures} lectures</span>
                    </li>
                    {course.curriculum && course.curriculum.length > 0 && (
                      <li className="flex items-center">
                        <PlayCircle className="h-4 w-4 mr-3 flex-shrink-0 text-primary" />
                        <span className="text-sm">{course.curriculum.length} modules</span>
                      </li>
                    )}
                    {(course.videoUrl || course.pdfUrl) && (
                      <li className="flex items-center">
                        <FileText className="h-4 w-4 mr-3 flex-shrink-0 text-primary" />
                        <span className="text-sm">Downloadable resources</span>
                      </li>
                    )}
                    {course.quiz && course.quiz.length > 0 && (
                      <li className="flex items-center">
                        <CheckCircle2 className="h-4 w-4 mr-3 flex-shrink-0 text-primary" />
                        <span className="text-sm">{course.quiz.length} quiz questions</span>
                      </li>
                    )}
                    <li className="flex items-center">
                      <Award className="h-4 w-4 mr-3 flex-shrink-0 text-primary" />
                      <span className="text-sm">Certificate of completion</span>
                    </li>
                  </ul>
                </div>

                {course.mandatory && (
                  <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <p className="text-sm text-amber-800 dark:text-amber-200">
                      <strong>⚠️ Required Training:</strong> This training is mandatory for your role.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;