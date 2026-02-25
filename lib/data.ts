export type Course = {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  discountedPrice?: number;
  instructor: {
    name: string;
    avatar: string;
    bio: string;
  };
  level: "All Levels";
  category: string;
  rating: number;
  ratingCount: number;
  duration: string;
  lessons: number;
  thumbnail: string;
  enrolled: number;
  features: string[];
  curriculum: {
    title: string;
    lessons: {
      title: string;
      duration: string;
      preview?: boolean;
    }[];
  }[];
  published: string;
  updated: string;
  tags: string[];
};

export const categories = [
  
  "Personal Development",
 
];

// export const featuredCourses: Course[] = [
//   {
//     id: "1",
//     title: "Course title goes here",
//     slug: "course-web-address-title-goes-here",
//     description:
//       "Course description goeas here",
//     price: 89.99,
//     discountedPrice: 19.99,
//     instructor: {
//       name: "instuctor name",
//       avatar: "https://images.pexels.com/photos/3772509/pexels-photo-3772509.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
//       bio: "Instructor bio goes here."
//     },
//     level: "All Levels",
//     category: "Personal Development",
//     rating: 4.7,
//     ratingCount: 154328,
//     duration: "1h 30m",
//     lessons: 1,
//     thumbnail: "https://images.pexels.com/photos/1181263/pexels-photo-1181263.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
//     enrolled: 782,
//     features: [
//       "Lifetime Access",
//       "Certificate of Completion",
//       "Downloadable Resources",
//     ],
//     curriculum: [
//       {
//         title: "Introduction to Personal Development",
//         lessons: [
//           {
//             title: "Personal Development Overview",
//             duration: "12:45",
//             preview: true,
//           },
//           {
//             title: "Setting Personal Goals",
//             duration: "22:15",
//             preview: true,
//           },
//           {
//             title: "Time Management Techniques",
//             duration: "18:30",
//           },
//         ],
//       },
     
//     ],
//     published: "2025-09-15",
//     updated: "2025-10-28",
//     tags: ["Personal Development", "Self Improvement", "Motivation", "Time Management" ],
//   },
//   {
//     id: "2",
//     title: "Machine Learning A-Z: Hands-On Python & R",
//     slug: "machine-learning-a-z",
//     description:
//       "Learn to create Machine Learning Algorithms in Python and R from two Data Science experts. Code templates included.",
//     price: 94.99,
//     discountedPrice: 14.99,
//     instructor: {
//       name: "Kirill Eremenko",
//       avatar: "https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
//       bio: "Data Scientist & Forex Systems Expert. Founder of SuperDataScience, focusing on creating high-quality educational materials."
//     },
//     level: "Beginner",
//     category: "Data Science",
//     rating: 4.5,
//     ratingCount: 137894,
//     duration: "44h 15m",
//     lessons: 308,
//     thumbnail: "https://images.pexels.com/photos/669615/pexels-photo-669615.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
//     enrolled: 692458,
//     features: [
//       "Lifetime Access",
//       "Certificate of Completion",
//       "Hands-on Exercises",
//       "Downloadable Resources",
//       "Assignments",
//     ],
//     curriculum: [
//       {
//         title: "Data Preprocessing",
//         lessons: [
//           {
//             title: "Importing Libraries",
//             duration: "08:15",
//             preview: true,
//           },
//           {
//             title: "Importing Datasets",
//             duration: "12:30",
//             preview: true,
//           },
//           {
//             title: "Handling Missing Data",
//             duration: "15:45",
//           },
//         ],
//       },
//       {
//         title: "Regression",
//         lessons: [
//           {
//             title: "Simple Linear Regression",
//             duration: "22:10",
//             preview: true,
//           },
//           {
//             title: "Multiple Linear Regression",
//             duration: "28:35",
//           },
//           {
//             title: "Polynomial Regression",
//             duration: "24:20",
//           },
//         ],
//       },
//     ],
//     published: "2021-07-22",
//     updated: "2023-11-15",
//     tags: ["Machine Learning", "Python", "R", "Data Science", "AI", "Statistics"],
//   },
 
// ];

// export const allCourses: Course[] = [
//   ...featuredCourses,
//   {
//     id: "5",
//     title: "Digital Marketing Masterclass",
//     slug: "digital-marketing-masterclass",
//     description:
//       "Master digital marketing strategy, social media marketing, SEO, YouTube, email, Facebook marketing, analytics & more!",
//     price: 79.99,
//     discountedPrice: 15.99,
//     instructor: {
//       name: "Phil Ebiner",
//       avatar: "https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
//       bio: "Top-rated instructor with expertise in marketing, photography, and video production."
//     },
//     level: "All Levels",
//     category: "Marketing",
//     rating: 4.5,
//     ratingCount: 98753,
//     duration: "28h 45m",
//     lessons: 265,
//     thumbnail: "https://images.pexels.com/photos/905163/pexels-photo-905163.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
//     enrolled: 452789,
//     features: [
//       "Lifetime Access",
//       "Certificate of Completion",
//       "Marketing Templates",
//       "Real-world Examples",
//       "Instructor Support",
//     ],
//     curriculum: [
//       {
//         title: "Marketing Fundamentals",
//         lessons: [
//           {
//             title: "What is Digital Marketing?",
//             duration: "15:30",
//             preview: true,
//           },
//           {
//             title: "Creating a Marketing Strategy",
//             duration: "22:45",
//             preview: true,
//           },
//           {
//             title: "Understanding Your Target Audience",
//             duration: "24:10",
//           },
//         ],
//       },
//       {
//         title: "Social Media Marketing",
//         lessons: [
//           {
//             title: "Facebook Marketing Essentials",
//             duration: "28:15",
//             preview: true,
//           },
//           {
//             title: "Instagram Growth Strategies",
//             duration: "26:30",
//           },
//           {
//             title: "LinkedIn for Business",
//             duration: "22:40",
//           },
//         ],
//       },
//     ],
//     published: "2022-02-18",
//     updated: "2023-09-20",
//     tags: ["Digital Marketing", "Social Media", "SEO", "Content Marketing", "Analytics"],
//   },
  
// ];

// Legacy placeholder for older UI components that expect a static course list.
// The app now loads trainings from the database.
export const allCourses: Course[] = [];
