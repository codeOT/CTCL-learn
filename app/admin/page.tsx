"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { categories } from "@/lib/data";
import {
  Plus,
  Pencil,
  Eye,
  Trash2,
  BookOpen,
  Loader2,
  Image as ImageIcon,
  X,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  XCircle,
  Download,
  Users,
  Award,
  TrendingUp,
  FileSpreadsheet,
  Search,
  Filter,
} from "lucide-react";
import * as XLSX from "xlsx";

type TrainingStatus = "Published";
type CourseLevel = "All Levels";

type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
};

type Training = {
  _id: string;
  title: string;
  department: string;
  lectures: number;
  mandatory: boolean;
  status: TrainingStatus;
  thumbnail: string;
  description: string;
  duration: string;
  level: CourseLevel;
  category: string;
  quiz?: QuizQuestion[];
  pdfUrl?: string;
};

type UserScore = {
  _id: string;
  user: { _id: string; name?: string; email: string } | null;
  training: { _id: string; title: string } | null;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  updatedAt: string;
};

export default function AdminTrainingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);

  const [userScores, setUserScores] = useState<UserScore[]>([]);
  const [scoresLoading, setScoresLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formStep, setFormStep] = useState(1);
  const [newTitle, setNewTitle] = useState("");
  const [newDepartment, setNewDepartment] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>("");
  const [newDescription, setNewDescription] = useState("");
  const [newLectures, setNewLectures] = useState("");
  const [newDuration, setNewDuration] = useState("");
  const [newLevel, setNewLevel] = useState<CourseLevel>("All Levels");
  const [newCategory, setNewCategory] = useState("");
  const [newMandatory, setNewMandatory] = useState(false);
  const [newStatus, setNewStatus] = useState<TrainingStatus>("Published");
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  const [expandedUser, setExpandedUser] = useState<string | null>(null);

  // Quiz state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [currentOptions, setCurrentOptions] = useState(["", "", "", ""]);
  const [currentCorrectAnswer, setCurrentCorrectAnswer] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/login");
      return;
    }

    if (session.user.role !== "admin") {
      router.push("/");
      return;
    }
  }, [session, status, router]);

  useEffect(() => {
    if (session?.user.role === "admin") {
      fetchTrainings();
      fetchUserScores();
    }
  }, [session]);

  const fetchTrainings = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/trainings");
      const data = await response.json();
      setTrainings(data.trainings || []);
    } catch (error) {
      console.error("Failed to fetch trainings:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserScores = async () => {
    try {
      setScoresLoading(true);
      const response = await fetch("/api/scores");
      const data = await response.json();
      setUserScores(data.scores || []);
    } catch (error) {
      console.error("Failed to fetch user scores:", error);
    } finally {
      setScoresLoading(false);
    }
  };

  const filteredTrainings = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return trainings;
    return trainings.filter((training) =>
      training.title.toLowerCase().includes(term),
    );
  }, [search, trainings]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalUsers = new Set(
      userScores.map((s) => s.user?._id).filter(Boolean),
    ).size;
    const totalAttempts = userScores.length;
    const passedAttempts = userScores.filter((s) => s.passed).length;
    const avgScore =
      userScores.length > 0
        ? Math.round(
            userScores.reduce((sum, s) => sum + s.percent, 0) /
              userScores.length,
          )
        : 0;

    return {
      totalUsers,
      totalAttempts,
      passedAttempts,
      passRate:
        totalAttempts > 0
          ? Math.round((passedAttempts / totalAttempts) * 100)
          : 0,
      avgScore,
    };
  }, [userScores]);

  // Filter users for search
  const filteredUserScores = useMemo(() => {
    const term = userSearch.trim().toLowerCase();
    if (!term) return userScores;
    return userScores.filter(
      (score) =>
        score.user?.name?.toLowerCase().includes(term) ||
        score.user?.email?.toLowerCase().includes(term),
    );
  }, [userSearch, userScores]);

  // Export to Excel function
  const exportToExcel = () => {
    // Group scores by user
    const userGroups = Object.entries(
      userScores.reduce(
        (acc, score) => {
          const userId = score.user?._id || "unknown";
          if (!acc[userId]) {
            acc[userId] = {
              user: score.user,
              scores: [],
            };
          }
          acc[userId].scores.push(score);
          return acc;
        },
        {} as Record<string, { user: any; scores: typeof userScores }>,
      ),
    );

    // Prepare data for Excel
    const excelData = userGroups.flatMap(([userId, data]) => {
      return data.scores.map((score) => ({
        "User Name": data.user?.name || "N/A",
        "User Email": data.user?.email || "N/A",
        "Training Title": score.training?.title || "Unknown Training",
        Score: `${score.score}/${score.total}`,
        Percentage: `${score.percent}%`,
        Status: score.passed ? "Passed" : "Failed",
        "Completion Date": new Date(score.updatedAt).toLocaleDateString(),
      }));
    });

    // Create workbook
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "User Scores");

    // Auto-size columns
    const maxWidth = 50;
    const colWidths = Object.keys(excelData[0] || {}).map((key) => ({
      wch: Math.min(
        maxWidth,
        Math.max(
          key.length,
          ...excelData.map((row) => String(row[key as keyof typeof row]).length),
        ),
      ),
    }));
    worksheet["!cols"] = colWidths;

    // Generate file
    const fileName = `training-scores-${new Date().toISOString().split("T")[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this training?")) return;

    try {
      const response = await fetch(`/api/trainings/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setTrainings((prev) => prev.filter((training) => training._id !== id));
      } else {
        alert("Failed to delete training");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("An error occurred while deleting");
    }
  };

  const handleThumbnailChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (file) {
      setThumbnailFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeThumbnail = () => {
    setThumbnailFile(null);
    setThumbnailPreview("");
  };

  const handlePdfChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setPdfFile(file);
  };

  const readFileAsDataUrl = (file: File) => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });
  };

  const handleAddQuestion = () => {
    if (!currentQuestion.trim()) return;

    const filledOptions = currentOptions.filter((opt) => opt.trim() !== "");
    if (filledOptions.length < 2) return;

    const newQuestion: QuizQuestion = {
      id: `q-${Date.now()}`,
      question: currentQuestion.trim(),
      options: filledOptions,
      correctAnswer: currentCorrectAnswer,
    };

    setQuizQuestions([...quizQuestions, newQuestion]);
    setCurrentQuestion("");
    setCurrentOptions(["", "", "", ""]);
    setCurrentCorrectAnswer(0);
  };

  const handleRemoveQuestion = (id: string) => {
    setQuizQuestions(quizQuestions.filter((q) => q.id !== id));
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...currentOptions];
    newOptions[index] = value;
    setCurrentOptions(newOptions);
  };

  const handleCreateTraining = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !newTitle.trim() ||
      !newDescription.trim() ||
      !thumbnailPreview ||
      !newCategory
    ) {
      alert("Please fill in all required fields including thumbnail image");
      return;
    }

    setIsSubmitting(true);

    try {
      const pdfDataUrl = pdfFile ? await readFileAsDataUrl(pdfFile) : "";

      const trainingData = {
        title: newTitle.trim(),
        department: newDepartment.trim() || "General",
        lectures: Number(newLectures) || 0,
        mandatory: Boolean(newMandatory),
        status: newStatus,
        thumbnail: thumbnailPreview,
        description: newDescription.trim(),
        duration: newDuration.trim() || "1h 0m",
        level: newLevel,
        category: newCategory.trim(),
        pdfUrl: pdfDataUrl,
        quiz: quizQuestions.length > 0 ? quizQuestions : [],
        features: ["Certificate of Completion", "Downloadable Resources"],
        tags: [newCategory.trim()],
        instructor: {
          name: "HR Training Team",
          avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a",
          bio: "Dedicated to employee development and training.",
        },
      };

      const response = await fetch("/api/trainings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(trainingData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.details || "Failed to create training",
        );
      }

      setTrainings((prev) => [data.training, ...prev]);
      resetForm();
      setIsCreateOpen(false);
      alert("Training created successfully!");
    } catch (error: any) {
      console.error("Create error:", error);
      alert(error.message || "An error occurred while creating training");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setNewTitle("");
    setNewDepartment("");
    setThumbnailFile(null);
    setThumbnailPreview("");
    setNewDescription("");
    setNewLectures("");
    setNewDuration("");
    setNewLevel("All Levels");
    setNewCategory("");
    setNewMandatory(false);
    setNewStatus("Published");
    setPdfFile(null);
    setQuizQuestions([]);
    setCurrentQuestion("");
    setCurrentOptions(["", "", "", ""]);
    setCurrentCorrectAnswer(0);
    setFormStep(1);
  };

  if (status === "loading" || loading) {
    return (
      <div className="container mx-auto px-6 py-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session || session.user.role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Training Management
              </h1>
              <p className="text-muted-foreground mt-1">
                Manage courses, track progress, and analyze performance
              </p>
            </div>

            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="shadow-lg hover:shadow-xl transition-shadow">
                  <Plus className="h-5 w-5 mr-2" />
                  New Training
                </Button>
              </DialogTrigger>

              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl">
                    Create New Training
                  </DialogTitle>
                  <DialogDescription>
                    Follow the steps to create a comprehensive training program
                  </DialogDescription>
                </DialogHeader>

                {/* Step Indicator */}
                <div className="flex items-center justify-between mb-6 px-4">
                  {[1, 2, 3, 4].map((step) => (
                    <div key={step} className="flex items-center flex-1">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                            formStep === step
                              ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                              : formStep > step
                                ? "bg-green-600 text-white"
                                : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          {formStep > step ? "✓" : step}
                        </div>
                        <span className="text-xs mt-1 text-center">
                          {step === 1 && "Basic"}
                          {step === 2 && "Details"}
                          {step === 3 && "Quiz"}
                          {step === 4 && "Review"}
                        </span>
                      </div>
                      {step < 4 && (
                        <div
                          className={`h-1 flex-1 mx-2 rounded ${
                            formStep > step ? "bg-green-600" : "bg-secondary"
                          }`}
                        />
                      )}
                    </div>
                  ))}
                </div>

                <form className="space-y-6" onSubmit={handleCreateTraining}>
                  {/* Step 1: Basic Information */}
                  {formStep === 1 && (
                    <div className="space-y-6 animate-in fade-in-50 duration-300">
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Basic Information</h3>

                        <div className="space-y-2">
                          <Label htmlFor="title">Training Title *</Label>
                          <Input
                            id="title"
                            value={newTitle}
                            onChange={(event) => setNewTitle(event.target.value)}
                            placeholder="e.g. Workplace Safety 101"
                            className="text-base"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="department">Department</Label>
                            <Input
                              id="department"
                              value={newDepartment}
                              onChange={(event) =>
                                setNewDepartment(event.target.value)
                              }
                              placeholder="e.g. Operations"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="category">Category *</Label>
                            <select
                              id="category"
                              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              value={newCategory}
                              onChange={(event) =>
                                setNewCategory(event.target.value)
                              }
                            >
                              <option value="">Select a category</option>
                              {categories.map((category) => (
                                <option key={category} value={category}>
                                  {category}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="description">Description *</Label>
                          <Textarea
                            id="description"
                            value={newDescription}
                            onChange={(event) =>
                              setNewDescription(event.target.value)
                            }
                            placeholder="Brief summary that will show on the home page"
                            rows={4}
                            className="resize-none"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="thumbnail">Thumbnail Image *</Label>
                          <div className="space-y-3">
                            {!thumbnailPreview ? (
                              <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer">
                                <input
                                  id="thumbnail"
                                  type="file"
                                  accept="image/*"
                                  onChange={handleThumbnailChange}
                                  className="hidden"
                                />
                                <label
                                  htmlFor="thumbnail"
                                  className="cursor-pointer"
                                >
                                  <ImageIcon className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                                  <p className="text-sm font-medium mb-1">
                                    Click to upload thumbnail
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    PNG, JPG, WebP up to 10MB
                                  </p>
                                </label>
                              </div>
                            ) : (
                              <div className="relative rounded-lg border overflow-hidden">
                                <Image
                                  src={thumbnailPreview}
                                  alt="Thumbnail preview"
                                  width={1200}
                                  height={480}
                                  className="w-full h-48 object-cover"
                                />
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="destructive"
                                  className="absolute top-2 right-2"
                                  onClick={removeThumbnail}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Course Details */}
                  {formStep === 2 && (
                    <div className="space-y-6 animate-in fade-in-50 duration-300">
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Course Details</h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="lectures">Number of Lectures</Label>
                            <Input
                              id="lectures"
                              type="number"
                              min={0}
                              value={newLectures}
                              onChange={(event) =>
                                setNewLectures(event.target.value)
                              }
                              placeholder="0"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="duration">Duration</Label>
                            <Input
                              id="duration"
                              value={newDuration}
                              onChange={(event) =>
                                setNewDuration(event.target.value)
                              }
                              placeholder="e.g. 3h 20m"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="level">Difficulty Level</Label>
                            <select
                              id="level"
                              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              value={newLevel}
                              onChange={(event) =>
                                setNewLevel(event.target.value as CourseLevel)
                              }
                            >
                              <option value="All Levels">All Levels</option>
                            </select>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="status">Publication Status</Label>
                            <select
                              id="status"
                              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              value={newStatus}
                              onChange={(event) =>
                                setNewStatus(event.target.value as TrainingStatus)
                              }
                            >
                              <option value="Published">Published</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3 p-4 bg-secondary/30 rounded-lg">
                          <input
                            id="mandatory"
                            type="checkbox"
                            checked={newMandatory}
                            onChange={(event) =>
                              setNewMandatory(event.target.checked)
                            }
                            className="h-5 w-5 rounded border-gray-300"
                          />
                          <div>
                            <Label
                              htmlFor="mandatory"
                              className="font-medium cursor-pointer"
                            >
                              Mandatory Training
                            </Label>
                            <p className="text-xs text-muted-foreground">
                              This training will be required for all employees
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="pdf">Training Material (PDF)</Label>
                          <Input
                            id="pdf"
                            type="file"
                            accept="application/pdf"
                            onChange={handlePdfChange}
                            className="cursor-pointer"
                          />
                          {pdfFile && (
                            <div className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-950/20 rounded-md">
                              <BookOpen className="h-4 w-4 text-green-600" />
                              <p className="text-sm text-green-600">
                                {pdfFile.name}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Quiz Questions */}
                  {formStep === 3 && (
                    <div className="space-y-6 animate-in fade-in-50 duration-300">
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-lg font-semibold">Quiz Questions</h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            Add quiz questions to assess learner comprehension
                          </p>
                        </div>

                        {quizQuestions.length > 0 && (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">
                                {quizQuestions.length} Question
                                {quizQuestions.length !== 1 ? "s" : ""} Added
                              </span>
                            </div>
                            {quizQuestions.map((q, idx) => (
                              <div
                                key={q.id}
                                className="flex items-start gap-3 p-4 bg-secondary/30 rounded-lg border"
                              >
                                <div className="flex-1">
                                  <p className="font-medium mb-2">
                                    {idx + 1}. {q.question}
                                  </p>
                                  <ul className="space-y-1.5">
                                    {q.options.map((opt, optIdx) => (
                                      <li
                                        key={optIdx}
                                        className={`text-sm flex items-center gap-2 ${
                                          optIdx === q.correctAnswer
                                            ? "text-green-600 font-medium"
                                            : "text-muted-foreground"
                                        }`}
                                      >
                                        {optIdx === q.correctAnswer && (
                                          <span className="text-green-600">✓</span>
                                        )}
                                        {opt}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleRemoveQuestion(q.id)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="space-y-4 p-5 border-2 border-dashed rounded-lg bg-secondary/20">
                          <h4 className="font-medium">Add New Question</h4>
                          <div className="space-y-2">
                            <Label htmlFor="question">Question</Label>
                            <Textarea
                              id="question"
                              value={currentQuestion}
                              onChange={(e) => setCurrentQuestion(e.target.value)}
                              placeholder="Enter quiz question"
                              rows={2}
                              className="resize-none"
                            />
                          </div>

                          <div className="space-y-3">
                            <Label>Answer Options (at least 2 required)</Label>
                            {currentOptions.map((option, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-3 bg-background p-2 rounded-md"
                              >
                                <input
                                  type="radio"
                                  name="correctAnswer"
                                  checked={currentCorrectAnswer === idx}
                                  onChange={() => setCurrentCorrectAnswer(idx)}
                                  className="h-4 w-4 cursor-pointer"
                                  title="Mark as correct answer"
                                />
                                <Input
                                  value={option}
                                  onChange={(e) =>
                                    handleOptionChange(idx, e.target.value)
                                  }
                                  placeholder={`Option ${idx + 1}`}
                                  className="flex-1"
                                />
                              </div>
                            ))}
                            <p className="text-xs text-muted-foreground italic">
                              ℹ️ Select the radio button next to the correct answer
                            </p>
                          </div>

                          <Button
                            type="button"
                            variant="default"
                            onClick={handleAddQuestion}
                            className="w-full"
                            disabled={
                              !currentQuestion.trim() ||
                              currentOptions.filter((o) => o.trim()).length < 2
                            }
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Question
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 4: Review */}
                  {formStep === 4 && (
                    <div className="space-y-6 animate-in fade-in-50 duration-300">
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Review & Submit</h3>

                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4 p-4 bg-secondary/20 rounded-lg">
                            <div>
                              <p className="text-sm text-muted-foreground">Title</p>
                              <p className="font-medium">{newTitle || "N/A"}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Department
                              </p>
                              <p className="font-medium">
                                {newDepartment || "General"}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Category
                              </p>
                              <p className="font-medium">{newCategory || "N/A"}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Level</p>
                              <p className="font-medium">{newLevel}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Duration
                              </p>
                              <p className="font-medium">
                                {newDuration || "1h 0m"}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Lectures
                              </p>
                              <p className="font-medium">{newLectures || "0"}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Status
                              </p>
                              <p className="font-medium">{newStatus}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Mandatory
                              </p>
                              <p className="font-medium">
                                {newMandatory ? "Yes" : "No"}
                              </p>
                            </div>
                          </div>

                          <div className="p-4 bg-secondary/20 rounded-lg">
                            <p className="text-sm text-muted-foreground mb-1">
                              Description
                            </p>
                            <p className="text-sm">{newDescription || "N/A"}</p>
                          </div>

                          {pdfFile && (
                            <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                              <div className="flex items-center gap-2">
                                <BookOpen className="h-5 w-5 text-green-600" />
                                <div>
                                  <p className="text-sm font-medium text-green-900 dark:text-green-100">
                                    PDF Attached
                                  </p>
                                  <p className="text-xs text-green-700 dark:text-green-300">
                                    {pdfFile.name}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          {quizQuestions.length > 0 && (
                            <div className="p-4 bg-secondary/20 rounded-lg">
                              <p className="text-sm text-muted-foreground mb-2">
                                Quiz Questions
                              </p>
                              <p className="font-medium">
                                {quizQuestions.length} question
                                {quizQuestions.length !== 1 ? "s" : ""} added
                              </p>
                            </div>
                          )}

                          {thumbnailPreview && (
                            <div>
                              <p className="text-sm text-muted-foreground mb-2">
                                Thumbnail Preview
                              </p>
                              <div className="rounded-lg border overflow-hidden max-w-md">
                                <Image
                                  src={thumbnailPreview}
                                  alt="Training thumbnail"
                                  width={1200}
                                  height={480}
                                  className="w-full h-48 object-cover"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <DialogFooter className="pt-6 border-t">
                    <div className="flex justify-between w-full">
                      <div>
                        {formStep > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setFormStep(formStep - 1)}
                          >
                            Previous
                          </Button>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => {
                            resetForm();
                            setIsCreateOpen(false);
                          }}
                        >
                          Cancel
                        </Button>
                        {formStep < 4 ? (
                          <Button
                            type="button"
                            onClick={() => setFormStep(formStep + 1)}
                            disabled={
                              formStep === 1 &&
                              (!newTitle.trim() ||
                                !thumbnailFile ||
                                !newDescription.trim() ||
                                !newCategory)
                            }
                          >
                            Next
                          </Button>
                        ) : (
                          <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Creating...
                              </>
                            ) : (
                              "Create Training"
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Trainings
                  </p>
                  <h3 className="text-3xl font-bold mt-2">{trainings.length}</h3>
                </div>
                <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                  <BookOpen className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Active Users
                  </p>
                  <h3 className="text-3xl font-bold mt-2">{stats.totalUsers}</h3>
                </div>
                <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Pass Rate
                  </p>
                  <h3 className="text-3xl font-bold mt-2">{stats.passRate}%</h3>
                </div>
                <div className="h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-950 flex items-center justify-center">
                  <Award className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          
        </div>

        {/* User Scores Section */}
        <Card className="mb-8 shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-primary/5 to-primary/10">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">Employee Performance</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Track individual progress and scores
                </p>
              </div>
              <Button
                onClick={exportToExcel}
                variant="outline"
                className="shadow-sm hover:shadow-md transition-shadow"
                disabled={userScores.length === 0}
              >
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Export to Excel
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {/* Search Bar */}
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users by name or email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {scoresLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : filteredUserScores.length === 0 ? (
              <div className="text-center py-10">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">
                  {userSearch ? "No users found matching your search." : "No scores submitted yet."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {Object.entries(
                  filteredUserScores.reduce(
                    (acc, score) => {
                      const userId = score.user?._id || "unknown";
                      if (!acc[userId]) {
                        acc[userId] = {
                          user: score.user,
                          scores: [],
                        };
                      }
                      acc[userId].scores.push(score);
                      return acc;
                    },
                    {} as Record<
                      string,
                      { user: any; scores: typeof userScores }
                    >,
                  ),
                ).map(([userId, data]) => {
                  const isExpanded = expandedUser === userId;
                  const totalScores = data.scores.length;
                  const passedScores = data.scores.filter((s) => s.passed).length;
                  const averagePercent = Math.round(
                    data.scores.reduce((sum, s) => sum + s.percent, 0) /
                      totalScores,
                  );

                  return (
                    <div
                      key={userId}
                      className="border rounded-xl overflow-hidden hover:shadow-md transition-all duration-200"
                    >
                      <button
                        onClick={() =>
                          setExpandedUser(isExpanded ? null : userId)
                        }
                        className="w-full p-5 hover:bg-secondary/30 transition-colors text-left"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 flex-1">
                            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-primary/60 text-primary-foreground flex items-center justify-center font-bold text-lg shadow-md">
                              {(data.user?.name ||
                                data.user?.email ||
                                "U")[0].toUpperCase()}
                            </div>

                            <div className="flex-1">
                              <p className="font-semibold text-lg">
                                {data.user?.name ||
                                  data.user?.email ||
                                  "Unknown User"}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {data.user?.email || "No email"}
                              </p>
                            </div>

                            <div className="hidden md:flex items-center gap-8">
                              <div className="text-center">
                                <p className="text-xs text-muted-foreground mb-1">
                                  Trainings
                                </p>
                                <p className="text-lg font-bold">{totalScores}</p>
                              </div>
                              <div className="text-center">
                                <p className="text-xs text-muted-foreground mb-1">
                                  Passed
                                </p>
                                <p className="text-lg font-bold text-green-600">
                                  {passedScores}
                                </p>
                              </div>
                              <div className="text-center">
                                <p className="text-xs text-muted-foreground mb-1">
                                  Avg Score
                                </p>
                                <p className="text-lg font-bold text-primary">
                                  {averagePercent}%
                                </p>
                              </div>
                            </div>

                            <div className="ml-4">
                              {isExpanded ? (
                                <ChevronUp className="h-5 w-5 text-muted-foreground" />
                              ) : (
                                <ChevronDown className="h-5 w-5 text-muted-foreground" />
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="md:hidden mt-4 flex items-center gap-6">
                          <div className="text-center">
                            <p className="text-xs text-muted-foreground">Trainings</p>
                            <p className="text-base font-bold">{totalScores}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs text-muted-foreground">Passed</p>
                            <p className="text-base font-bold text-green-600">
                              {passedScores}
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs text-muted-foreground">Avg Score</p>
                            <p className="text-base font-bold text-primary">
                              {averagePercent}%
                            </p>
                          </div>
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t bg-gradient-to-br from-secondary/20 to-secondary/5 p-5">
                          <h4 className="font-semibold mb-4 flex items-center gap-2 text-lg">
                            <BookOpen className="h-5 w-5 text-primary" />
                            Training Results
                          </h4>
                          <div className="space-y-3">
                            {data.scores.map((score) => (
                              <div
                                key={score._id}
                                className="bg-background rounded-lg p-5 border shadow-sm hover:shadow-md transition-shadow"
                              >
                                <div className="flex items-start justify-between gap-4">
                                  <div className="flex-1">
                                    <h5 className="font-semibold text-base mb-3">
                                      {score.training?.title ||
                                        "Unknown Training"}
                                    </h5>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                      <div className="bg-secondary/30 rounded-lg p-3">
                                        <p className="text-xs text-muted-foreground mb-1">
                                          Score
                                        </p>
                                        <p className="text-lg font-bold">
                                          {score.score} / {score.total}
                                        </p>
                                      </div>
                                      <div className="bg-secondary/30 rounded-lg p-3">
                                        <p className="text-xs text-muted-foreground mb-1">
                                          Percentage
                                        </p>
                                        <p className="text-lg font-bold text-primary">
                                          {score.percent}%
                                        </p>
                                      </div>
                                      <div className="bg-secondary/30 rounded-lg p-3">
                                        <p className="text-xs text-muted-foreground mb-1">
                                          Status
                                        </p>
                                        <div className="mt-1">
                                          {score.passed ? (
                                            <Badge className="bg-green-600 hover:bg-green-700">
                                              <CheckCircle className="h-3 w-3 mr-1" />
                                              Passed
                                            </Badge>
                                          ) : (
                                            <Badge variant="destructive">
                                              <XCircle className="h-3 w-3 mr-1" />
                                              Failed
                                            </Badge>
                                          )}
                                        </div>
                                      </div>
                                      <div className="bg-secondary/30 rounded-lg p-3">
                                        <p className="text-xs text-muted-foreground mb-1">
                                          Date
                                        </p>
                                        <p className="text-sm font-semibold">
                                          {new Date(
                                            score.updatedAt,
                                          ).toLocaleDateString("en-US", {
                                            month: "short",
                                            day: "numeric",
                                            year: "numeric",
                                          })}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Trainings Table Section */}
        <Card className="shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-primary/5 to-primary/10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <CardTitle className="text-2xl">All Trainings</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Manage and organize your training courses
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="relative w-full sm:w-96">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search trainings by title..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="pl-10"
                />
              </div>
              <p className="text-sm text-muted-foreground whitespace-nowrap">
                Showing {filteredTrainings.length} of {trainings.length} trainings
              </p>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/30">
                    <TableHead className="font-semibold">Title</TableHead>
                    <TableHead className="font-semibold">Department</TableHead>
                    <TableHead className="font-semibold">Lectures</TableHead>
                    <TableHead className="font-semibold">Mandatory</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="text-right font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filteredTrainings.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-12 text-center"
                      >
                        <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                        <p className="text-sm text-muted-foreground">
                          {search ? "No trainings found matching your search." : "No trainings available. Create your first training to get started."}
                        </p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTrainings.map((training) => (
                      <TableRow key={training._id} className="hover:bg-secondary/20 transition-colors">
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                              <BookOpen className="h-5 w-5 text-primary" />
                            </div>
                            <span className="font-semibold">{training.title}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-medium">
                            {training.department}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">{training.lectures}</span>
                        </TableCell>
                        <TableCell>
                          {training.mandatory ? (
                            <Badge className="bg-orange-500 hover:bg-orange-600">
                              Required
                            </Badge>
                          ) : (
                            <Badge variant="secondary">Optional</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              training.status === "Published"
                                ? "bg-green-600 hover:bg-green-700"
                                : "bg-amber-600 hover:bg-amber-700"
                            }
                          >
                            {training.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link href={`/admin/trainings/${training._id}`}>
                              <Button size="sm" variant="outline" className="hover:bg-blue-50 dark:hover:bg-blue-950">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Link href={`/admin/trainings/${training._id}/edit`}>
                              <Button size="sm" variant="outline" className="hover:bg-amber-50 dark:hover:bg-amber-950">
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950 border-red-200 dark:border-red-900"
                              onClick={() => handleDelete(training._id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}