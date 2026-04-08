"use client";

import { useCallback, useEffect, useState, FormEvent, ChangeEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, Save, Plus, Trash2, Image as ImageIcon, X, BookOpen } from "lucide-react";
import { categories } from "@/lib/data";

type TrainingStatus = "Draft";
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

export default function EditTrainingPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Basic fields
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [description, setDescription] = useState("");
  const [lectures, setLectures] = useState("");
  const [duration, setDuration] = useState("");
  const [level, setLevel] = useState<CourseLevel>("All Levels");
  const [category, setCategory] = useState("");
  const [mandatory, setMandatory] = useState(false);
  const [status, setStatus] = useState<TrainingStatus>("Draft");

  // Thumbnail upload
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>("");

  // PDF
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [existingPdfUrl, setExistingPdfUrl] = useState<string>("");

  // Quiz state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [currentOptions, setCurrentOptions] = useState(["", "", "", ""]);
  const [currentCorrectAnswer, setCurrentCorrectAnswer] = useState(0);

  const fetchTraining = useCallback(async () => {
    try {
      const response = await fetch(`/api/trainings/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        const training: Training = data.training;

        setTitle(training.title);
        setDepartment(training.department);
        setThumbnail(training.thumbnail);
        setThumbnailPreview(training.thumbnail);
        setDescription(training.description);
        setLectures(training.lectures.toString());
        setDuration(training.duration);
        setLevel(training.level);
        setCategory(training.category);
        setMandatory(training.mandatory);
        setStatus(training.status);
        setQuizQuestions(training.quiz || []);
        setExistingPdfUrl(training.pdfUrl || "");
      } else {
        router.push("/admin");
      }
    } catch (error) {
      console.error("Failed to fetch training:", error);
      router.push("/admin");
    } finally {
      setLoading(false);
    }
  }, [params.id, router]);

  useEffect(() => {
    fetchTraining();
  }, [fetchTraining]);

  // Thumbnail handlers 
  const handleThumbnailChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (file) {
      setThumbnailFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setThumbnailPreview(result);
        setThumbnail(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeThumbnail = () => {
    setThumbnailFile(null);
    setThumbnailPreview("");
    setThumbnail("");
  };

  // PDF handlers 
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

  // Quiz handlers 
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

  // Submit 
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !thumbnail || !category) {
      alert("Please fill in all required fields");
      return;
    }

    setSaving(true);

    try {
      const pdfDataUrl = pdfFile ? await readFileAsDataUrl(pdfFile) : existingPdfUrl;

      const response = await fetch(`/api/trainings/${params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          department: department.trim(),
          lectures: Number(lectures),
          mandatory,
          status,
          thumbnail,
          description: description.trim(),
          duration: duration.trim(),
          level,
          category: category.trim(),
          pdfUrl: pdfDataUrl,
          quiz: quizQuestions,
        }),
      });

      if (response.ok) {
        alert("Training updated successfully!");
        router.push("/admin");
      } else {
        const error = await response.json();
        alert(error.error || "Failed to update training");
      }
    } catch (error) {
      console.error("Update error:", error);
      alert("An error occurred while updating");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8 max-w-4xl">
      <Link href="/admin">
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Trainings
        </Button>
      </Link>

      <h1 className="text-3xl font-bold mb-6">Edit Training</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information  */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Training Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Input
                  id="department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <select
                  id="category"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="resize-none"
                required
              />
            </div>

            {/* Thumbnail Upload */}
            <div className="space-y-2">
              <Label>Thumbnail Image *</Label>
              {!thumbnailPreview ? (
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer">
                  <input
                    id="thumbnail-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailChange}
                    className="hidden"
                  />
                  <label htmlFor="thumbnail-upload" className="cursor-pointer">
                    <ImageIcon className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                    <p className="text-sm font-medium mb-1">Click to upload thumbnail</p>
                    <p className="text-xs text-muted-foreground">PNG, JPG, WebP up to 10MB</p>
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
          </CardContent>
        </Card>

        {/* Training Details */}
        <Card>
          <CardHeader>
            <CardTitle>Course Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lectures">Number of Lectures</Label>
                <Input
                  id="lectures"
                  type="number"
                  min={0}
                  value={lectures}
                  onChange={(e) => setLectures(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration</Label>
                <Input
                  id="duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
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
                  value={level}
                  onChange={(e) => setLevel(e.target.value as CourseLevel)}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="All Levels">All Levels</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Publication Status</Label>
                <select
                  id="status"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TrainingStatus)}
                >
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                </select>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-4 bg-secondary/30 rounded-lg">
              <input
                id="mandatory"
                type="checkbox"
                checked={mandatory}
                onChange={(e) => setMandatory(e.target.checked)}
                className="h-5 w-5 rounded border-gray-300"
              />
              <div>
                <Label htmlFor="mandatory" className="font-medium cursor-pointer">
                  Mandatory Training
                </Label>
                <p className="text-xs text-muted-foreground">
                  This training will be required for all employees
                </p>
              </div>
            </div>

            {/* PDF Upload */}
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
                  <p className="text-sm text-green-600">{pdfFile.name} (new)</p>
                </div>
              )}
              {!pdfFile && existingPdfUrl && (
                <div className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-950/20 rounded-md">
                  <BookOpen className="h-4 w-4 text-blue-600" />
                  <p className="text-sm text-blue-600">PDF already attached</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quiz Questions */}
        <Card>
          <CardHeader>
            <CardTitle>Quiz Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Existing questions list */}
            {quizQuestions.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {quizQuestions.length} Question{quizQuestions.length !== 1 ? "s" : ""} Added
                  </span>
                </div>
                {quizQuestions.map((q, idx) => (
                  <div key={q.id} className="flex items-start gap-3 p-4 bg-secondary/30 rounded-lg border">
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

            {quizQuestions.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-2">
                No quiz questions yet. Add one below.
              </p>
            )}

            {/* Add new question form */}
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
                  <div key={idx} className="flex items-center gap-3 bg-background p-2 rounded-md">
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
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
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
          </CardContent>
        </Card>

        {/* Submit Buttons */}
        <div className="flex gap-4 justify-end">
          <Link href="/admin/trainings">
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}