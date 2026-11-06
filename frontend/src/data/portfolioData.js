import {
  FaGithub,
  FaLinkedin,
  FaXTwitter,
  FaEnvelope,
} from "react-icons/fa6";
import {
  FaInstagram,
  FaHtml5,
  FaCss3Alt,
  FaJs,
  FaReact,
  FaCode,
} from "react-icons/fa";
import { CgProfile } from "react-icons/cg";
import {
  SiTailwindcss,
  SiMongodb,
  SiExpress,
  SiFlutter,
  SiCplusplus,
  SiC,
  SiCodechef,
  SiLeetcode,
  SiGeeksforgeeks,
  SiHackerrank,
  SiCodeforces,
} from "react-icons/si";
import { DiNodejsSmall } from "react-icons/di";
import { GiNinjaHead } from "react-icons/gi";

export const PROFILE = {
  name: "Manish Dewangan",
  firstName: "Manish",
  lastName: "Dewangan",
  roles: ["MERN Stack Developer", "Android App Developer"],
  tagline:
    "Turning ideas into powerful digital products through modern development, intuitive design, and performance-focused user experiences.",
  location: "Raipur, India",
  email: "manishdewangan1302@gmail.com",
  availability: "Available for work",
  responseTime: "Within 24 hours",
  resumeLocalUrl: "/Manish_Dewangan_Resume.pdf",
  resumeExternalUrl:
    "https://res.cloudinary.com/dm7lxtbgi/image/upload/v1781988329/Manish_Dewangan_Resume_iel698.pdf",
  quote: "Success is built on consistency, not luck",
  bioParagraphs: [
    "A Computer Science student and a passionate developer who enjoys building real-world applications and improving problem-solving skills through coding.",
    "I like creating full-stack web applications and experimenting with ideas like smart systems and user-focused dashboards.",
    "Apart from development, I actively work on improving my problem-solving skills and explore new technologies.",
  ],
  quickFacts: [
    { label: "Location", value: "Raipur, India" },
    { label: "Education", value: "B.Tech CSE" },
    { label: "Experience", value: "2+ Years Coding" },
    { label: "Focus", value: "Full Stack Dev" },
  ],
};

export const SOCIAL_LINKS = [
  {
    Icon: CgProfile,
    label: "Codolio",
    href: "https://codolio.com/profile/Manish_Dewangan",
  },
  {
    Icon: FaGithub,
    label: "GitHub",
    href: "https://github.com/Manish-Dewangan",
  },
  {
    Icon: FaLinkedin,
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/manish-dewangan/",
  },
  {
    Icon: FaXTwitter,
    label: "X",
    href: "https://x.com/Manishdew1302",
  },
  {
    Icon: FaInstagram,
    label: "Instagram",
    href: "https://www.instagram.com/manish_dewangan_13/",
  },
];

export const ABOUT_SOCIALS = [
  {
    Icon: FaGithub,
    label: "GitHub",
    href: "https://github.com/Manish-Dewangan",
  },
  {
    Icon: FaLinkedin,
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/manish-dewangan/",
  },
  {
    Icon: FaXTwitter,
    label: "X",
    href: "https://x.com/Manishdew1302",
  },
  {
    Icon: FaEnvelope,
    label: "Email",
    href: `mailto:${PROFILE.email}`,
  },
];

export const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Education", href: "#education" },
  { label: "Certificates", href: "#certificate" },
  { label: "Achievements", href: "#achievements" },
  { label: "Contact", href: "#contact" },
];

export const SKILLS = [
  { icon: SiC, name: "C", color: "#A8B9CC", category: "Languages" },
  { icon: SiCplusplus, name: "C++", color: "#3B82F6", category: "Languages" },
  { icon: FaJs, name: "JavaScript", color: "#F7DF1E", category: "Languages" },
  { icon: FaHtml5, name: "HTML", color: "#E34F26", category: "Frontend" },
  { icon: FaCss3Alt, name: "CSS", color: "#38BDF8", category: "Frontend" },
  { icon: FaReact, name: "React", color: "#61DAFB", category: "Frontend" },
  {
    icon: SiTailwindcss,
    name: "Tailwind",
    color: "#06B6D4",
    category: "Frontend",
  },
  {
    icon: DiNodejsSmall,
    name: "Node.js",
    color: "#68A063",
    category: "Backend & Mobile",
  },
  {
    icon: SiExpress,
    name: "Express.js",
    color: "#E2E8F0",
    category: "Backend & Mobile",
  },
  {
    icon: SiMongodb,
    name: "MongoDB",
    color: "#47A248",
    category: "Backend & Mobile",
  },
  {
    icon: SiFlutter,
    name: "Flutter",
    color: "#38BDF8",
    category: "Backend & Mobile",
  },
];

export const SKILL_CATEGORIES = ["All", "Languages", "Frontend", "Backend & Mobile"];

// Note: Projects are now stored in MongoDB and fetched via /api/projects.
// The original project migration seed lives in server/src/scripts/seed.js.

export const EDUCATION = [
  {
    degree: "B.Tech CSE",
    institution:
      "Shri Shankaracharya Institute of Professional Management and Technology (SSIPMT)",
    location: "Raipur",
    duration: "2023 - 2027",
    grade: "CGPA: 7.6",
    description:
      "Pursuing Bachelor's degree with focus on software development, data structures, and algorithms.",
    current: true,
  },
  {
    degree: "12th Grade (Mathematics)",
    institution: "Advani Oerlikon Government Higher Secondary School",
    location: "Birgaon, Raipur",
    duration: "2023",
    grade: "Grade: 77.60%",
    description:
      "Completed Higher Secondary Education with Mathematics as major subject.",
    current: false,
  },
  {
    degree: "10th Grade",
    institution: "Pragya Vidya Mandir",
    location: "Urla, Raipur",
    duration: "2021",
    grade: "Grade: 96%",
    description:
      "Completed Secondary School Education with outstanding academic performance.",
    current: false,
  },
];

export const CERTIFICATES = [
  {
    id: 1,
    title: "Frontend Web Developer Certificate",
    issuer: "Infosys",
    date: "2025",
    image: "/certificates/frontend_infosys.png",
  },
  {
    id: 2,
    title: "GFG C Nation Skill Up",
    issuer: "GeeksForGeeks",
    date: "2025",
    image: "/certificates/gfg_c.png",
  },
  {
    id: 3,
    title: "GFG C++ Course",
    issuer: "GeeksForGeeks",
    date: "2025",
    image: "/certificates/gfg_cpp.png",
  },
  {
    id: 4,
    title: "GFG Python Certificate",
    issuer: "GeeksForGeeks",
    date: "2025",
    image: "/certificates/gfg-python.png",
  },
  {
    id: 5,
    title: "Problem Solving Basic",
    issuer: "HackerRank",
    date: "2025",
    image: "/certificates/ps_basic_hr.png",
  },
  {
    id: 6,
    title: "GFG 160 DSA Challenge",
    issuer: "GeeksForGeeks",
    date: "2025",
    image: "/certificates/gfg_160.png",
  },
];

export const CODING_PROFILES = [
  {
    platform: "CodeChef",
    rating: "2 Star",
    icon: SiCodechef,
    link: "https://codechef.com/users/manish1302",
    accent: "#fb923c",
  },
  {
    platform: "HackerRank",
    rating: "5 Star C++",
    icon: SiHackerrank,
    link: "https://www.hackerrank.com/profile/manish_dewangan1",
    accent: "#4ade80",
  },
  {
    platform: "LeetCode",
    rating: "170+ Problems Solved",
    icon: SiLeetcode,
    link: "https://leetcode.com/u/Manish130206",
    accent: "#facc15",
  },
  {
    platform: "Codeforces",
    rating: "Newbie (450+)",
    icon: SiCodeforces,
    link: "https://codeforces.com/profile/Manish_D13",
    accent: "#a78bfa",
  },
  {
    platform: "GeeksForGeeks",
    rating: "600+ Problems Solved",
    icon: SiGeeksforgeeks,
    link: "https://www.geeksforgeeks.org/profile/manish_d1302",
    accent: "#22c55e",
  },
  {
    platform: "Code 360",
    rating: "1523 (Achiever)",
    icon: GiNinjaHead,
    link: "https://www.naukri.com/code360/profile/ManishD",
    accent: "#38bdf8",
  },
  {
    platform: "AtCoder",
    rating: "165 (10 Kyu)",
    icon: FaCode,
    link: "https://atcoder.jp/users/Manish_D13",
    accent: "#cbd5e1",
  },
];

export const AWARDS = [
  {
    title: "x10 Time College Topper",
    organizer: "Coding 360",
    date: "2024 - Present",
    tag: "Ranking",
  },
  {
    title: "500+ Days of Coding Streak",
    organizer: "Overall Platforms",
    date: "2024 - Present",
    tag: "Consistency",
  },
  {
    title: "1st Position in Digital Poster Making Competition",
    organizer: "NSS SSIPMT, Raipur",
    date: "2025",
    tag: "1st Place",
  },
  {
    title: "2nd Position in Photography Competition",
    organizer: "NSS SSIPMT, Raipur",
    date: "2024",
    tag: "2nd Place",
  },
];

export const ACHIEVEMENT_STATS = [
  { value: 3000, suffix: "+", label: "Problems Solved" },
  { value: 35, suffix: "+", label: "Contests Participated" },
  { value: 500, suffix: "+", label: "Active Days" },
  { value: 1000, suffix: "+", label: "Coding Hours" },
];
