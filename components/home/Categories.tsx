import Link from "next/link";
import { categories } from "@/lib/data";
import { cn } from "@/lib/utils";

const COLORS = [
  "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300",
  "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
  "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300",
  "bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300",
  "bg-rose-100 text-rose-800 dark:bg-rose-900/20 dark:text-rose-300",
  "bg-teal-100 text-teal-800 dark:bg-teal-900/20 dark:text-teal-300",
  "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-300",
  "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300",
  "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/20 dark:text-cyan-300",
  "bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-300",
];

const Categories = () => {
  return (
    <section className="py-16 bg-muted/50">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight">Browse by Category</h2>
          <p className="mt-2 text-muted-foreground max-w-2xl mx-auto">
            Explore our wide range of courses across different categories
          </p>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {categories.map((category, index) => (
            <Link
              key={category}
              href={`/courses?category=${encodeURIComponent(category)}`}
              className={cn(
                "flex items-center justify-center p-6 rounded-lg transition-all hover:scale-105",
                "font-medium text-center",
                COLORS[index % COLORS.length]
              )}
            >
              {category}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;