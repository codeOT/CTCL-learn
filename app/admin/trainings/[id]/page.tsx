"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Users,
  Award,
  FileText,
  Loader2,
  Pencil,
} from "lucide-react";

type Training = {
  _id: string;
  title: string;
  department: string;
  lectures: number;
  mandatory: boolean;
  status: string;
  thumbnail: string;
  description: string;
  duration: string;
  level: string;
  category: string;
  quiz?: Array<{
    question: string;
    options: string[];
    correctAnswer: number;
  }>;
};

export default function ViewTrainingPage() {
  const params = useParams();
  const router = useRouter();
  const [training, setTraining] = useState<Training | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTraining = useCallback(async () => {
    try {
      const response = await fetch(`/api/trainings/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setTraining(data.training);
      } else {
        router.push("/admin/trainings");
      }
    } catch (error) {
      console.error("Failed to fetch training:", error);
      router.push("/admin/trainings");
    } finally {
      setLoading(false);
    }
  }, [params.id, router]);

  useEffect(() => {
    fetchTraining();
  }, [fetchTraining]);

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!training) {
    return null;
  }

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-6">
        <Link href="/admin/">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Trainings
          </Button>
        </Link>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Training Details</h1>
          <Link href={`/admin/trainings/${training._id}/edit`}>
            <Button>
              <Pencil className="h-4 w-4 mr-2" />
              Edit Training
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Thumbnail */}
          <Card>
            <CardContent className="p-0">
              <div className="aspect-video w-full overflow-hidden rounded-t-lg">
                <Image
                  src={training.thumbnail}
                  alt={training.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="w-full h-full object-cover"
                />
              </div>
            </CardContent>
          </Card>

          {/* Title & Description */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-2xl mb-2">{training.title}</CardTitle>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant={training.status === "Published" ? "default" : "secondary"}>
                      {training.status}
                    </Badge>
                    {training.mandatory && (
                      <Badge variant="destructive">Mandatory</Badge>
                    )}
                    <Badge variant="outline">{training.level}</Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-muted-foreground">{training.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Department</p>
                    <p className="font-medium">{training.department}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Category</p>
                    <p className="font-medium">{training.category}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quiz Questions */}
          {training.quiz && training.quiz.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Quiz Questions ({training.quiz.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {training.quiz.map((question, idx) => (
                    <div key={idx} className="pb-6 border-b last:border-0">
                      <p className="font-semibold mb-3">
                        {idx + 1}. {question.question}
                      </p>
                      <div className="space-y-2 ml-4">
                        {question.options.map((option, optIdx) => (
                          <div
                            key={optIdx}
                            className={`p-3 rounded-md ${
                              optIdx === question.correctAnswer
                                ? "bg-green-50 border border-green-200 text-green-900"
                                : "bg-secondary/30"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {optIdx === question.correctAnswer && (
                                <span className="text-green-600 font-bold">✓</span>
                              )}
                              <span>{option}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Training Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Duration</p>
                  <p className="font-medium">{training.duration}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Lectures</p>
                  <p className="font-medium">{training.lectures}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Level</p>
                  <p className="font-medium">{training.level}</p>
                </div>
              </div>

              {training.quiz && (
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Quiz Questions</p>
                    <p className="font-medium">{training.quiz.length}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}