"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link  from "next/link";
import {
  SearchIcon,
  GraduationCap,
  Building2,
  Award,
  Clock,
  Users,
} from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

const TrainingHeroSection = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/training?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <section className="relative bg-gradient-to-b from-primary/5 via-background to-background pb-16 pt-24 md:pt-32 md:pb-24">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="container mx-auto px-4 md:px-8 relative z-10">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <GraduationCap className="h-4 w-4" />
            Welcome to Your Learning Journey
          </motion.div>

          <motion.h1
            className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Empower Your Team.{" "}
            <span className=" bg-clip-text">
              Build Success
            </span>{" "}
            Together.
          </motion.h1>

          <motion.p
            className="mt-6 text-lg md:text-xl max-w-3xl text-muted-foreground"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Comprehensive training programs designed to onboard, upskill, and
            develop your workforce for excellence in every role.
          </motion.p>

          <motion.form
            className="mt-8 w-full max-w-2xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            onSubmit={handleSearch}
          >
            <div className="relative">
              <SearchIcon className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search training programs, departments, or topics..."
                className="pl-11 py-6 rounded-full text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button
                type="submit"
                className="absolute right-1.5 top-1.5 rounded-full px-6"
              >
                Search
              </Button>
            </div>
          </motion.form>

          <motion.div
            className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-3xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="flex flex-col items-center p-4 rounded-lg bg-card border">
              <Building2 className="h-8 w-8 text-primary mb-2" />
              <p className="text-2xl font-bold">15+</p>
              <p className="text-sm text-muted-foreground">Training Programs</p>
            </div>
            <div className="flex flex-col items-center p-4 rounded-lg bg-card border">
              <Users className="h-8 w-8 text-primary mb-2" />
              <p className="text-2xl font-bold">50+</p>
              <p className="text-sm text-muted-foreground">Employees Trained</p>
            </div>
            <div className="flex flex-col items-center p-4 rounded-lg bg-card border">
              <Clock className="h-8 w-8 text-primary mb-2" />
              <p className="text-2xl font-bold">20+</p>
              <p className="text-sm text-muted-foreground">Hours of Content</p>
            </div>
            <div className="flex flex-col items-center p-4 rounded-lg bg-card border">
              <Award className="h-8 w-8 text-primary mb-2" />
              <p className="text-2xl font-bold">98%</p>
              <p className="text-sm text-muted-foreground">Completion Rate</p>
            </div>
          </motion.div>

          <motion.div
            className="mt-10 flex flex-wrap justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Button size="lg" className="rounded-full px-8">
              Browse All Training
            </Button>

            <Link
              href="/profile"
              className="inline-flex items-center justify-center rounded-full px-8 h-11 border border-input bg-background hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              View My Progress
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TrainingHeroSection;
