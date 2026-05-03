"use client";

import { useState, useEffect } from "react";
import { Artwork, Student, Course } from "@prisma/client";
import { Plus, Search, Filter, ChevronDown, Upload } from "lucide-react";
import Loading, { LoadingCard } from "@/components/ui/Loading";
import ErrorState from "@/components/ui/Error";
import { EmptyArtworks } from "@/components/ui/Empty";
import ArtworkCard from "@/components/artwork/ArtworkCard";
import {
  TotalArtworksCard,
  TotalStudentsCard,
  CompletedReviewsCard,
  PendingReviewsCard,
} from "@/components/stats/StatCard";

interface FullArtwork extends Artwork {
  student?: Student | null;
  course?: Course | null;
}

interface Stats {
  totalArtworks: number;
  totalStudents: number;
  completedReviews: number;
  pendingReviews: number;
}

export default function PortfolioPage() {
  const [artworks, setArtworks] = useState<FullArtwork[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalArtworks: 0,
    totalStudents: 0,
    completedReviews: 0,
    pendingReviews: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [filterVisible, setFilterVisible] = useState<boolean | "">("");
  const [filterCommented, setFilterCommented] = useState<boolean | "">("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [artworksRes, studentsRes, coursesRes] = await Promise.all([
        fetch("/api/artworks"),
        fetch("/api/students"),
        fetch("/api/courses"),
      ]);

      if (!artworksRes.ok || !studentsRes.ok || !coursesRes.ok) {
        throw new Error("获取数据失败");
      }

      const artworksData = await artworksRes.json();
      const studentsData = await studentsRes.json();
      const coursesData = await coursesRes.json();

      setArtworks(artworksData.artworks || []);
      setStudents(studentsData.students || []);
      setCourses(coursesData.courses || []);

      const allArtworks = artworksData.artworks || [];
      setStats({
        totalArtworks: allArtworks.length,
        totalStudents: (studentsData.students || []).length,
        completedReviews: allArtworks.filter(
          (a: Artwork) => a.teacherComment
        ).length,
        pendingReviews: allArtworks.filter(
          (a: Artwork) => !a.teacherComment
        ).length,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "获取数据失败");
    } finally {
      setLoading(false);
    }
  };

  const filteredArtworks = artworks.filter((artwork) => {
    const matchesSearch =
      !searchTerm ||
      artwork.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (artwork.description?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (artwork.courseTheme?.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStudent = !selectedStudent || artwork.studentId === selectedStudent;
    const matchesCourse = !selectedCourse || artwork.courseId === selectedCourse;
    const matchesVisible =
      filterVisible === "" || artwork.isVisibleToParent === filterVisible;
    const matchesCommented =
      filterCommented === "" ||
      (filterCommented ? !!artwork.teacherComment : !artwork.teacherComment);

    return (
      matchesSearch &&
      matchesStudent &&
      matchesCourse &&
      matchesVisible &&
      matchesCommented
    );
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">作品归档</h1>
          <p className="text-gray-500 mt-1">管理和归档学生作品</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm p-6 animate-pulse-slow">
              <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-32"></div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <LoadingCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ErrorState
          title="加载失败"
          message={error}
          onRetry={fetchData}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">作品归档</h1>
          <p className="text-gray-500 mt-1">管理和归档学生作品，记录成长轨迹</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-medium">
          <Plus className="w-4 h-4" />
          <Upload className="w-4 h-4" />
          上传作品
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <TotalArtworksCard count={stats.totalArtworks} />
        <TotalStudentsCard count={stats.totalStudents} />
        <CompletedReviewsCard
          completed={stats.completedReviews}
          total={stats.totalArtworks}
        />
        <PendingReviewsCard count={stats.pendingReviews} />
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索作品标题、描述或课程主题..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 border rounded-lg transition-colors ${
              showFilters
                ? "bg-primary-50 border-primary-200 text-primary-600"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Filter className="w-4 h-4" />
            筛选条件
            <ChevronDown
              className={`w-4 h-4 transition-transform ${
                showFilters ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-100 animate-fade-in">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                学员
              </label>
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">全部学员</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} ({student.gender === "男" ? "男" : "女"} · {student.age}岁)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                课程
              </label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">全部课程</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                家长可见
              </label>
              <select
                value={filterVisible === "" ? "" : String(filterVisible)}
                onChange={(e) => {
                  if (e.target.value === "") {
                    setFilterVisible("");
                  } else {
                    setFilterVisible(e.target.value === "true");
                  }
                }}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">全部</option>
                <option value="true">已公开</option>
                <option value="false">未公开</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                点评状态
              </label>
              <select
                value={filterCommented === "" ? "" : String(filterCommented)}
                onChange={(e) => {
                  if (e.target.value === "") {
                    setFilterCommented("");
                  } else {
                    setFilterCommented(e.target.value === "true");
                  }
                }}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">全部</option>
                <option value="true">已点评</option>
                <option value="false">待点评</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">
          共找到 <span className="font-medium text-gray-900">{filteredArtworks.length}</span> 件作品
        </p>
      </div>

      {filteredArtworks.length === 0 ? (
        <EmptyArtworks />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredArtworks.map((artwork) => (
            <ArtworkCard
              key={artwork.id}
              artwork={artwork}
              onView={(a) => console.log("View artwork:", a)}
              onEdit={(a) => console.log("Edit artwork:", a)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
