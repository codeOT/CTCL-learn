"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchIcon, SlidersHorizontal } from "lucide-react";
import { allCourses, categories } from "@/lib/data";
import CourseCard from "./CourseCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

const CourseGrid = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [filtersVisible, setFiltersVisible] = useState(false);

  const filteredCourses = allCourses.filter(course => {
    // Search filter
    const matchesSearch = searchQuery === "" || 
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Category filter
    const matchesCategory = selectedCategory === "all" || 
      course.category === selectedCategory;
    
    // Level filter
    const matchesLevel = selectedLevel === "all" || 
      course.level === selectedLevel;
    
    return matchesSearch && matchesCategory && matchesLevel;
  });

  return (
    <div className="container mx-auto px-4 md:px-8 py-8">
      <div className="flex flex-col md:flex-row items-start gap-8">
        {/* Sidebar Filters - Desktop */}
        <aside className="hidden lg:block w-64 sticky top-24">
          <div className="bg-card rounded-lg border p-6">
            <h3 className="font-medium text-lg mb-4">Filters</h3>
            
            <div className="space-y-6">
              {/* Category Filter */}
              <div>
                <h4 className="font-medium mb-2">Category</h4>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <Checkbox 
                      id="category-all" 
                      checked={selectedCategory === "all"}
                      onCheckedChange={() => setSelectedCategory("all")}
                    />
                    <label 
                      htmlFor="category-all" 
                      className="ml-2 text-sm font-medium cursor-pointer"
                    >
                      All Categories
                    </label>
                  </div>
                  
                  {categories.map(category => (
                    <div key={category} className="flex items-center">
                      <Checkbox 
                        id={`category-${category}`} 
                        checked={selectedCategory === category}
                        onCheckedChange={() => setSelectedCategory(category)}
                      />
                      <label 
                        htmlFor={`category-${category}`} 
                        className="ml-2 text-sm font-medium cursor-pointer"
                      >
                        {category}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Level Filter */}
              <div>
                <h4 className="font-medium mb-2">Level</h4>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <Checkbox 
                      id="level-all" 
                      checked={selectedLevel === "all"}
                      onCheckedChange={() => setSelectedLevel("all")}
                    />
                    <label 
                      htmlFor="level-all" 
                      className="ml-2 text-sm font-medium cursor-pointer"
                    >
                      All Levels
                    </label>
                  </div>
                  
                  {["Beginner", "Intermediate", "Advanced", "All Levels"].map(level => (
                    <div key={level} className="flex items-center">
                      <Checkbox 
                        id={`level-${level}`} 
                        checked={selectedLevel === level}
                        onCheckedChange={() => setSelectedLevel(level)}
                      />
                      <label 
                        htmlFor={`level-${level}`} 
                        className="ml-2 text-sm font-medium cursor-pointer"
                      >
                        {level}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          {/* Search and Filters */}
          <div className="mb-8 space-y-4">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search for courses..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex space-x-2">
                {selectedCategory !== "all" && (
                  <Badge variant="secondary" className="px-3 py-1">
                    {selectedCategory}
                    <button 
                      className="ml-2"
                      onClick={() => setSelectedCategory("all")}
                    >
                      &times;
                    </button>
                  </Badge>
                )}
                
                {selectedLevel !== "all" && (
                  <Badge variant="secondary" className="px-3 py-1">
                    {selectedLevel}
                    <button 
                      className="ml-2"
                      onClick={() => setSelectedLevel("all")}
                    >
                      &times;
                    </button>
                  </Badge>
                )}
              </div>
              
              <Button 
                variant="outline" 
                size="sm" 
                className="lg:hidden"
                onClick={() => setFiltersVisible(!filtersVisible)}
              >
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </div>
            
            {/* Mobile Filters */}
            {filtersVisible && (
              <div className="lg:hidden border rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">Category</h4>
                    <Select 
                      value={selectedCategory} 
                      onValueChange={setSelectedCategory}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map(category => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Level</h4>
                    <Select 
                      value={selectedLevel} 
                      onValueChange={setSelectedLevel}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All Levels" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Levels</SelectItem>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">Intermediate</SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                        <SelectItem value="All Levels">All Levels</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Course Listing */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">
                {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''}
              </h2>
              
              <Select defaultValue="popular">
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Most Popular</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map(course => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
            
            {filteredCourses.length === 0 && (
              <div className="text-center py-12">
                <h3 className="text-xl font-medium mb-2">No courses found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or filter criteria
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseGrid;