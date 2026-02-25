"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Award,
  Volume2,
  VolumeX,
  Download,
  Maximize,
  Loader2,
  BookOpen,
  ClipboardList,
  Home,
  RotateCcw,
  ArrowLeft,
} from "lucide-react";

type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
};

type Training = {
  _id: string;
  title: string;
  description?: string;
  pdfUrl?: string;
  quiz?: QuizQuestion[];
};

const DEFAULT_VIDEO_URL = "/intro.mp4";

declare global {
  interface Window {
    pdfjsLib?: any;
  }
}

function dataUrlToBlobUrl(dataUrl: string) {
  const parts = dataUrl.split(",");
  if (parts.length < 2) return dataUrl;

  const meta = parts[0];
  const base64 = parts.slice(1).join(",");
  const mimeMatch = meta.match(/data:(.*?);base64/i);
  const mime = mimeMatch?.[1] || "application/pdf";

  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  const blob = new Blob([bytes], { type: mime });
  return URL.createObjectURL(blob);
}

const CoursePlayer = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const trainingId = searchParams.get("id");
  const { data: session } = useSession();

  const [training, setTraining] = useState<Training | null>(null);
  const [trainingLoading, setTrainingLoading] = useState(true);
  const [trainingError, setTrainingError] = useState("");
  const [resolvedPdfUrl, setResolvedPdfUrl] = useState<string>("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isReading, setIsReading] = useState(false);
  const [readingSpeed, setReadingSpeed] = useState(1);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [pdfDocument, setPdfDocument] = useState<any>(null);
  const [currentPageText, setCurrentPageText] = useState("");
  const [videoWatched, setVideoWatched] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  const pdfContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [sendingCertificate, setSendingCertificate] = useState(false);
  const [certificateSent, setCertificateSent] = useState(false);
  const [emailError, setEmailError] = useState("");

  // Load training data
  useEffect(() => {
    let ignore = false;

    const loadTraining = async () => {
      try {
        setTrainingLoading(true);
        setTrainingError("");

        if (!trainingId) {
          setTrainingError("Missing training id");
          return;
        }

        const response = await fetch(`/api/trainings/${trainingId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.error || "Failed to load training");
        }

        if (!ignore) {
          setTraining(data.training);
        }
      } catch (err: any) {
        if (!ignore) {
          setTrainingError(err?.message || "Failed to load training");
          setTraining(null);
        }
      } finally {
        if (!ignore) {
          setTrainingLoading(false);
        }
      }
    };

    loadTraining();

    return () => {
      ignore = true;
    };
  }, [trainingId]);

  // Resolve PDF URL
  useEffect(() => {
    setResolvedPdfUrl("");

    if (!training?.pdfUrl) return;

    if (training.pdfUrl.startsWith("data:")) {
      const blobUrl = dataUrlToBlobUrl(training.pdfUrl);
      setResolvedPdfUrl(blobUrl);
      return () => {
        URL.revokeObjectURL(blobUrl);
      };
    }

    setResolvedPdfUrl(training.pdfUrl);
  }, [training?.pdfUrl]);

  const lessonData = useMemo(
    () => ({
      id: training?._id ?? "",
      title: training?.title ?? "Course Player",
      description: training?.description ?? "",
      videoUrl: DEFAULT_VIDEO_URL,
      pdfUrl: resolvedPdfUrl,
      quiz: {
        title: "Knowledge Check",
        questions: training?.quiz ?? [],
      },
    }),
    [training, resolvedPdfUrl]
  );

  // Load PDF.js and document
  useEffect(() => {
    setCurrentPage(1);
    setTotalPages(0);
    setPdfDocument(null);
    setCurrentPageText("");

    if (!lessonData.pdfUrl) {
      setPdfLoading(false);
      return;
    }

    const loadPDFPageCount = async () => {
      setPdfLoading(true);

      if (window.pdfjsLib) {
        loadPDFDocument();
        return;
      }

      const script = document.createElement("script");
      script.src =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
      script.async = true;

      script.onload = () => {
        console.log("PDF.js loaded successfully");
        loadPDFDocument();
      };

      script.onerror = () => {
        console.error("Failed to load PDF.js library");
        setPdfLoading(false);
      };

      document.head.appendChild(script);
    };

    const loadPDFDocument = async () => {
      try {
        const pdfjsLib = window.pdfjsLib;
        if (!pdfjsLib) {
          console.error("PDF.js library not available");
          setPdfLoading(false);
          return;
        }

        pdfjsLib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

        console.log("Loading PDF from:", lessonData.pdfUrl);

        const loadingTask = pdfjsLib.getDocument(lessonData.pdfUrl);
        const pdf = await loadingTask.promise;

        console.log("PDF loaded, total pages:", pdf.numPages);
        setTotalPages(pdf.numPages);
        setPdfDocument(pdf);
        setPdfLoading(false);

        extractPageText(pdf, 1);
      } catch (error) {
        console.error("Error loading PDF document:", error);
        setPdfLoading(false);
      }
    };

    loadPDFPageCount();
  }, [lessonData.pdfUrl]);

  // Render PDF page on canvas
  const renderPage = async (pdf: any, pageNumber: number) => {
    try {
      const page = await pdf.getPage(pageNumber);
      const canvas = canvasRef.current;
      if (!canvas) return;

      const context = canvas.getContext("2d");
      if (!context) return;

      const viewport = page.getViewport({ scale: 1.5 });
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };

      await page.render(renderContext).promise;
    } catch (error) {
      console.error("Error rendering page:", error);
    }
  };

  // Extract text from page
  const extractPageText = async (pdf: any, pageNumber: number) => {
    try {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const text = textContent.items.map((item: any) => item.str).join(" ");
      setCurrentPageText(text);
      console.log(
        "Extracted text from page",
        pageNumber,
        ":",
        text.substring(0, 100) + "..."
      );
    } catch (error) {
      console.error("Error extracting text from page:", error);
      setCurrentPageText("Unable to extract text from this page.");
    }
  };

  // Render page when currentPage changes
  useEffect(() => {
    if (pdfDocument && currentPage > 0) {
      renderPage(pdfDocument, currentPage);
      extractPageText(pdfDocument, currentPage);
    }
  }, [currentPage, pdfDocument]);

  // Video progress tracking
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const progress = (video.currentTime / video.duration) * 100;
      setVideoProgress(progress);
      if (progress >= 80) {
        setVideoWatched(true);
      }
    };

    const handleEnded = () => {
      setVideoWatched(true);
      setVideoProgress(100);
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("ended", handleEnded);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("ended", handleEnded);
    };
  }, []);

  const pdfProgress = totalPages > 0 ? (currentPage / totalPages) * 100 : 0;

  // Text-to-speech functions
  const startReading = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();

      const text = currentPageText || `Page ${currentPage} content is loading...`;

      if (!currentPageText) {
        alert("Please wait for the page text to load.");
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = readingSpeed;
      utterance.pitch = 1;
      utterance.volume = 1;

      utterance.onstart = () => {
        console.log("Started reading page", currentPage);
        setIsReading(true);
      };

      utterance.onend = () => {
        console.log("Finished reading page", currentPage);
        setIsReading(false);

        if (currentPage < totalPages) {
          setTimeout(() => {
            setCurrentPage((prev) => prev + 1);
          }, 1000);
        }
      };

      utterance.onerror = (event: any) => {
        console.error("Speech error:", event);
        setIsReading(false);
      };

      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech is not supported in your browser.");
    }
  };

  const stopReading = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsReading(false);
    }
  };

  const toggleReading = () => {
    if (isReading) {
      stopReading();
    } else {
      startReading();
    }
  };

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      stopReading();
      setCurrentPage((prev) => prev + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      stopReading();
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleQuizAnswer = (questionId: string, answerIndex: number) => {
    setQuizAnswers((prev) => ({ ...prev, [questionId]: answerIndex }));
  };

  const sendCertificateAutomatically = async (score: number, total: number) => {
    const percentage = (score / total) * 100;
    if (percentage < 80 || !session?.user?.email || !session?.user?.name) {
      return;
    }

    setSendingCertificate(true);
    setEmailError("");

    try {
      const response = await fetch("/api/send-certificate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          studentName: session.user.name,
          studentEmail: session.user.email,
          courseTitle: lessonData.title,
          score: score,
          total: total,
          trainingId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send certificate");
      }

      setCertificateSent(true);
    } catch (error: any) {
      console.error("Error sending certificate:", error);
      setEmailError(
        error.message || "Failed to send certificate. Please try again."
      );
    } finally {
      setSendingCertificate(false);
    }
  };

  const submitQuiz = async () => {
    let score = 0;
    const total = lessonData.quiz.questions.length;

    lessonData.quiz.questions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctAnswer) {
        score++;
      }
    });

    setQuizScore(score);
    setQuizSubmitted(true);

    await sendCertificateAutomatically(score, total);

    if (!trainingId) return;

    try {
      await fetch("/api/scores", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ trainingId, score, total }),
      });
    } catch (err) {
      console.error("Failed to submit score:", err);
    }
  };

  const resetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
    setCertificateSent(false);
    setEmailError("");
  };

  if (trainingLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading course...</p>
        </div>
      </div>
    );
  }

  if (trainingError || !training) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">⚠️</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Error Loading Course</h2>
            <p className="text-muted-foreground mb-6">
              {trainingError || "Course not found"}
            </p>
            <Button onClick={() => router.push("/")}>
              <Home className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const overallProgress =
    (videoProgress * 0.3 + pdfProgress * 0.4 + (quizSubmitted ? 30 : 0)) / 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <Button variant="ghost" size="sm" onClick={() => router.push("/")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Courses
            </Button>
            <div className="text-sm font-medium text-muted-foreground">
              Overall Progress: {Math.round(overallProgress)}%
            </div>
          </div>

          <div>
            <h1 className="text-2xl lg:text-3xl font-bold mb-2">
              {lessonData.title}
            </h1>
            {lessonData.description && (
              <p className="text-muted-foreground">{lessonData.description}</p>
            )}
          </div>

          <Progress value={overallProgress} className="h-2 mt-4" />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {!showQuiz ? (
          <div className="space-y-8">
            {/* Video Section */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="bg-black aspect-video w-full relative">
                  <video
                    ref={videoRef}
                    className="w-full h-full"
                    controls
                    controlsList="nodownload"
                    preload="metadata"
                  >
                    <source src={lessonData.videoUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>

                  {videoWatched && (
                    <div className="absolute top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 shadow-lg">
                      <CheckCircle2 className="h-4 w-4" />
                      Completed
                    </div>
                  )}
                </div>

                <div className="p-6 bg-white dark:bg-gray-900">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Video Progress</span>
                    <span className="text-sm text-muted-foreground">
                      {Math.round(videoProgress)}%
                    </span>
                  </div>
                  <Progress value={videoProgress} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Course Material Section */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <BookOpen className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">Course Material</h2>
                      <p className="text-sm text-muted-foreground">
                        {pdfLoading
                          ? "Loading PDF..."
                          : `Page ${currentPage} of ${totalPages}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setReadingSpeed(
                          readingSpeed === 1
                            ? 1.5
                            : readingSpeed === 1.5
                            ? 0.75
                            : 1
                        )
                      }
                    >
                      Speed: {readingSpeed}x
                    </Button>
                    <Button
                      variant={isReading ? "destructive" : "default"}
                      size="sm"
                      onClick={toggleReading}
                    >
                      {isReading ? (
                        <>
                          <VolumeX className="h-4 w-4 mr-2" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4 mr-2" />
                          Read
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(lessonData.pdfUrl, "_blank")}
                    >
                      <Maximize className="h-4 w-4 mr-2" />
                      Fullscreen
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const link = document.createElement("a");
                        link.href = lessonData.pdfUrl;
                        link.download = `${lessonData.title}.pdf`;
                        link.click();
                      }}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="mb-4">
                  <Progress value={pdfProgress} className="h-2" />
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm text-muted-foreground">
                      Reading Progress
                    </span>
                    <span className="text-sm font-medium">
                      {Math.round(pdfProgress)}%
                    </span>
                  </div>
                </div>

                {/* PDF Canvas */}
                <div
                  ref={pdfContainerRef}
                  className="bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden mb-6 flex items-center justify-center min-h-[600px]"
                >
                  {pdfLoading ? (
                    <div className="text-center py-20">
                      <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
                      <p className="text-muted-foreground">Loading PDF...</p>
                    </div>
                  ) : (
                    <canvas
                      ref={canvasRef}
                      className="max-w-full h-auto shadow-lg"
                    />
                  )}
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between mb-6">
                  <Button
                    variant="outline"
                    onClick={goToPreviousPage}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>

                  <div className="flex items-center gap-2">
                    {totalPages > 0 &&
                      Array.from({ length: Math.min(totalPages, 10) }, (_, idx) => {
                        const pageNum = idx + 1;
                        return (
                          <button
                            key={idx}
                            onClick={() => {
                              stopReading();
                              setCurrentPage(pageNum);
                            }}
                            className={`w-2 h-2 rounded-full transition-all ${
                              pageNum === currentPage
                                ? "bg-primary w-8"
                                : pageNum <= currentPage
                                ? "bg-primary/50"
                                : "bg-muted-foreground/30"
                            }`}
                          />
                        );
                      })}
                    {totalPages > 10 && (
                      <span className="text-xs text-muted-foreground">
                        +{totalPages - 10} more
                      </span>
                    )}
                  </div>

                  <Button
                    variant="outline"
                    onClick={goToNextPage}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>

                {/* Complete Material Button */}
                {currentPage === totalPages && totalPages > 0 && (
                  <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <CheckCircle2 className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold">Material Complete!</h3>
                            <p className="text-sm text-muted-foreground">
                              {lessonData.quiz.questions.length > 0
                                ? "Ready to test your knowledge?"
                                : "You've completed this course!"}
                            </p>
                          </div>
                        </div>
                        {lessonData.quiz.questions.length > 0 && (
                          <Button onClick={() => setShowQuiz(true)}>
                            Start Quiz
                            <ChevronRight className="h-4 w-4 ml-2" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </div>
        ) : !quizSubmitted ? (
          // Quiz Section
          <div className="space-y-6">
            <Card className="bg-gradient-to-r from-primary/10 to-purple-500/10 border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center">
                    <ClipboardList className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-1">
                      {lessonData.quiz.title}
                    </h2>
                    <p className="text-muted-foreground">
                      {lessonData.quiz.questions.length} questions · 80% required to
                      pass
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              {lessonData.quiz.questions.map((question, idx) => (
                <Card key={question.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="font-bold text-primary">{idx + 1}</span>
                      </div>
                      <h3 className="text-lg font-semibold pt-1.5">
                        {question.question}
                      </h3>
                    </div>

                    <div className="space-y-3 ml-14">
                      {question.options.map((option, optionIdx) => (
                        <button
                          key={optionIdx}
                          onClick={() => handleQuizAnswer(question.id, optionIdx)}
                          className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                            quizAnswers[question.id] === optionIdx
                              ? "border-primary bg-primary/5 shadow-sm"
                              : "border-border hover:border-primary/50 hover:bg-muted/50"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                                quizAnswers[question.id] === optionIdx
                                  ? "border-primary bg-primary"
                                  : "border-border"
                              }`}
                            >
                              {quizAnswers[question.id] === optionIdx && (
                                <div className="w-3 h-3 rounded-full bg-white" />
                              )}
                            </div>
                            <span className="flex-1">{option}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex justify-center pt-4 gap-3">
              <Button
                variant="outline"
                onClick={() => setShowQuiz(false)}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Material
              </Button>
              <Button
                onClick={submitQuiz}
                disabled={
                  Object.keys(quizAnswers).length !==
                  lessonData.quiz.questions.length
                }
                size="lg"
                className="px-12"
              >
                Submit Quiz
                <ChevronRight className="h-5 w-5 ml-2" />
              </Button>
            </div>
          </div>
        ) : (
          // Quiz Results (same as before)
          <div className="space-y-6">
            <Card className="border-2">
              <CardContent className="p-12 text-center">
                <div
                  className={`w-28 h-28 rounded-full mx-auto mb-6 flex items-center justify-center ${
                    quizScore / lessonData.quiz.questions.length >= 0.7
                      ? "bg-gradient-to-br from-green-400 to-green-600"
                      : "bg-gradient-to-br from-amber-400 to-amber-600"
                  }`}
                >
                  <Award className="h-16 w-16 text-white" />
                </div>

                <h2 className="text-4xl font-bold mb-3">Quiz Complete!</h2>
                <div className="text-6xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent mb-4">
                  {quizScore} / {lessonData.quiz.questions.length}
                </div>
                <p className="text-2xl text-muted-foreground mb-8">
                  You scored{" "}
                  {Math.round(
                    (quizScore / lessonData.quiz.questions.length) * 100
                  )}
                  %
                </p>

                {quizScore / lessonData.quiz.questions.length >= 0.7 ? (
                  <div className="space-y-6">
                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6">
                      <h3 className="text-xl font-bold text-green-900 dark:text-green-100 mb-2">
                        🎉 Congratulations!
                      </h3>
                      <p className="text-green-800 dark:text-green-200">
                        You passed the quiz and completed this course.
                      </p>
                    </div>

                    {sendingCertificate && (
                      <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-center gap-3">
                            <Loader2 className="h-6 w-6 text-blue-600 animate-spin" />
                            <p className="text-blue-800 dark:text-blue-200 font-medium">
                              Sending certificate to {session?.user?.email}...
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {certificateSent && (
                      <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                        <CardContent className="p-6">
                          <div className="flex items-center gap-3 mb-3">
                            <CheckCircle2 className="h-7 w-7 text-green-600" />
                            <h3 className="font-bold text-xl text-green-900 dark:text-green-100">
                              Certificate Sent! 📧
                            </h3>
                          </div>
                          <p className="text-green-800 dark:text-green-200">
                            Your certificate has been sent to{" "}
                            <strong>{session?.user?.email}</strong>
                          </p>
                        </CardContent>
                      </Card>
                    )}

                    {emailError && (
                      <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
                        <CardContent className="p-6">
                          <p className="text-red-800 dark:text-red-200">
                            {emailError}
                          </p>
                        </CardContent>
                      </Card>
                    )}

                    <div className="flex gap-3 justify-center">
                      <Button
                        size="lg"
                        variant="outline"
                        onClick={() => router.push("/")}
                      >
                        <Home className="h-5 w-5 mr-2" />
                        Back to Courses
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6">
                      <p className="text-amber-900 dark:text-amber-100 font-semibold">
                        You need at least 80% to pass. Review the material and try
                        again.
                      </p>
                    </div>
                    <div className="flex gap-3 justify-center">
                      <Button
                        size="lg"
                        variant="outline"
                        onClick={() => {
                          setShowQuiz(false);
                          setCurrentPage(1);
                        }}
                      >
                        <BookOpen className="h-5 w-5 mr-2" />
                        Review Material
                      </Button>
                      <Button size="lg" onClick={resetQuiz}>
                        <RotateCcw className="h-5 w-5 mr-2" />
                        Retake Quiz
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Answer Review */}
            <div>
              <h3 className="text-2xl font-bold mb-6">Answer Review</h3>
              <div className="space-y-4">
                {lessonData.quiz.questions.map((question, idx) => {
                  const userAnswer = quizAnswers[question.id];
                  const isCorrect = userAnswer === question.correctAnswer;

                  return (
                    <Card
                      key={question.id}
                      className={`border-2 ${
                        isCorrect
                          ? "border-green-500 bg-green-50/30 dark:bg-green-900/10"
                          : "border-red-500 bg-red-50/30 dark:bg-red-900/10"
                      }`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-start gap-4">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                                isCorrect
                                  ? "bg-green-100 dark:bg-green-900/50"
                                  : "bg-red-100 dark:bg-red-900/50"
                              }`}
                            >
                              <span className="font-bold">{idx + 1}</span>
                            </div>
                            <h4 className="font-semibold text-lg pt-1.5">
                              {question.question}
                            </h4>
                          </div>
                          {isCorrect ? (
                            <CheckCircle2 className="h-7 w-7 text-green-600 flex-shrink-0" />
                          ) : (
                            <div className="w-7 h-7 rounded-full border-2 border-red-600 flex items-center justify-center flex-shrink-0">
                              <span className="text-red-600 text-xl font-bold leading-none">
                                ×
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2 ml-14">
                          {question.options.map((option, optionIdx) => {
                            const isUserPick = optionIdx === userAnswer;

                            return (
                              <div
                                key={optionIdx}
                                className={`p-4 rounded-lg border ${
                                  isUserPick && isCorrect
                                    ? "bg-green-50 dark:bg-green-900/20 border-green-500"
                                    : isUserPick && !isCorrect
                                    ? "bg-red-50 dark:bg-red-900/20 border-red-500"
                                    : "bg-background border-border"
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span>{option}</span>
                                  {isUserPick && (
                                    <span
                                      className={`text-xs font-semibold px-3 py-1 rounded-full ${
                                        isCorrect
                                          ? "text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900/50"
                                          : "text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-900/50"
                                      }`}
                                    >
                                      Your Answer
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursePlayer;