"use client";

import { useState, useEffect } from "react";
import { Student, Artwork, Enrollment, Course, ParentFeedback } from "@prisma/client";
import {
  User,
  TrendingUp,
  Calendar,
  MessageCircle,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import Loading from "@/components/ui/Loading";
import ErrorState from "@/components/ui/Error";
import { EmptyStudents } from "@/components/ui/Empty";
import StudentCard from "@/components/student/StudentCard";
import ArtworkTimeline from "@/components/timeline/ArtworkTimeline";
import SkillRadarChart, { MultipleRadarChart } from "@/components/charts/SkillRadarChart";
import {
  CompletedReviewsCard,
  RenewalPendingCard,
} from "@/components/stats/StatCard";
import {
  formatDate,
  formatDateTime,
  getEnrollmentStatusText,
  getEnrollmentStatusColor,
  getAverageScore,
  parseTags,
} from "@/lib/utils";
import Image from "next/image";

interface FullStudent extends Student {
  artworks: Artwork[];
  enrollments: (Enrollment & {
    course: Course | null;
  })[];
  feedbacks: ParentFeedback[];
  _count: {
    artworks: number;
    enrollments: number;
  };
}

interface Stats {
  totalStudents: number;
  renewalPending: number;
  totalArtworks: number;
  completedReviews: number;
}

export default function GrowthPage() {
  const [students, setStudents] = useState<FullStudent[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<FullStudent | null>(null);
  const [stats, setStats] = useState<Stats>({
    totalStudents: 0,
    renewalPending: 0,
    totalArtworks: 0,
    completedReviews: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [studentsRes, artworksRes] = await Promise.all([
        fetch("/api/students"),
        fetch("/api/artworks"),
      ]);

      if (!studentsRes.ok || !artworksRes.ok) {
        throw new Error("获取数据失败");
      }

      const studentsData = await studentsRes.json();
      const artworksData = await artworksRes.json();

      const allStudents = studentsData.students || [];
      const allArtworks = artworksData.artworks || [];

      setStudents(allStudents);
      setStats({
        totalStudents: allStudents.length,
        renewalPending: allStudents.filter((s: FullStudent) =>
          s.enrollments?.some((e: Enrollment) => e.status === "RENEWAL_PENDING")
        ).length,
        totalArtworks: allArtworks.length,
        completedReviews: allArtworks.filter((a: Artwork) => a.teacherComment)
          .length,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "获取数据失败");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectStudent = (student: Student) => {
    const fullStudent = students.find((s) => s.id === student.id);
    setSelectedStudent(fullStudent || null);
  };

  const renewalPendingStudents = students.filter((s) =>
    s.enrollments?.some((e) => e.status === "RENEWAL_PENDING")
  );

  // 计算选中学生的平均技能分数
  const getStudentAvgScores = (student: FullStudent) => {
    if (!student.artworks || student.artworks.length === 0) {
      return {
        creativity: 0,
        technique: 0,
        expression: 0,
        colorSense: 0,
        composition: 0,
        attention: 0,
      };
    }

    const artworks = student.artworks;
    const count = artworks.length;

    return {
      creativity: Math.round(
        artworks.reduce((sum, a) => sum + a.creativity, 0) / count
      ),
      technique: Math.round(
        artworks.reduce((sum, a) => sum + a.technique, 0) / count
      ),
      expression: Math.round(
        artworks.reduce((sum, a) => sum + a.expression, 0) / count
      ),
      colorSense: Math.round(
        artworks.reduce((sum, a) => sum + a.colorSense, 0) / count
      ),
      composition: Math.round(
        artworks.reduce((sum, a) => sum + a.composition, 0) / count
      ),
      attention: Math.round(
        artworks.reduce((sum, a) => sum + a.attention, 0) / count
      ),
    };
  };

  // 获取所有学员的平均分数用于对比
  const getAllStudentsAvgScores = () => {
    if (students.length === 0) return null;

    const allScores = students
      .filter((s) => s.artworks && s.artworks.length > 0)
      .map(getStudentAvgScores);

    if (allScores.length === 0) return null;

    return {
      creativity: Math.round(
        allScores.reduce((sum, s) => sum + s.creativity, 0) / allScores.length
      ),
      technique: Math.round(
        allScores.reduce((sum, s) => sum + s.technique, 0) / allScores.length
      ),
      expression: Math.round(
        allScores.reduce((sum, s) => sum + s.expression, 0) / allScores.length
      ),
      colorSense: Math.round(
        allScores.reduce((sum, s) => sum + s.colorSense, 0) / allScores.length
      ),
      composition: Math.round(
        allScores.reduce((sum, s) => sum + s.composition, 0) / allScores.length
      ),
      attention: Math.round(
        allScores.reduce((sum, s) => sum + s.attention, 0) / allScores.length
      ),
    };
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">学员成长档案</h1>
          <p className="text-gray-500 mt-1">查看学员成长轨迹和续班状态</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {[1, 2].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm p-6 animate-pulse-slow">
              <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-32"></div>
            </div>
          ))}
        </div>

        <Loading text="加载学员数据中..." />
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
          <h1 className="text-2xl font-bold text-gray-900">学员成长档案</h1>
          <p className="text-gray-500 mt-1">
            查看学员成长轨迹、能力雷达图和续班状态
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <CompletedReviewsCard
          completed={stats.completedReviews}
          total={stats.totalArtworks}
        />
        <RenewalPendingCard count={stats.renewalPending} />
      </div>

      {renewalPendingStudents.length > 0 && (
        <div className="bg-warning-50 border border-warning-200 rounded-xl p-4 mb-8">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-warning-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-medium text-warning-800 mb-2">
                待续班学员 ({renewalPendingStudents.length} 人)
              </h3>
              <div className="flex flex-wrap gap-2">
                {renewalPendingStudents.map((student) => (
                  <button
                    key={student.id}
                    onClick={() => handleSelectStudent(student)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-lg border border-warning-300 hover:bg-warning-100 transition-colors text-sm"
                  >
                    <User className="w-3.5 h-3.5 text-warning-600" />
                    <span className="text-warning-700">{student.name}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-warning-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm p-4 sticky top-24">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              学员列表 ({students.length})
            </h2>

            {students.length === 0 ? (
              <EmptyStudents />
            ) : (
              <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto pr-1">
                {students.map((student) => (
                  <StudentCard
                    key={student.id}
                    student={student}
                    onSelect={handleSelectStudent}
                    selected={selectedStudent?.id === student.id}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          {selectedStudent ? (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex flex-col sm:flex-row gap-6">
                  <div className="relative flex-shrink-0">
                    <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-100">
                      {selectedStudent.avatarUrl ? (
                        <Image
                          src={selectedStudent.avatarUrl}
                          alt={selectedStudent.name}
                          width={96}
                          height={96}
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-primary-100 flex items-center justify-center">
                          <span className="text-primary-600 font-bold text-3xl">
                            {selectedStudent.name.charAt(0)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">
                          {selectedStudent.name}
                        </h2>
                        <p className="text-gray-500 mt-1">
                          {selectedStudent.gender === "男" ? "男孩" : "女孩"} ·{" "}
                          {selectedStudent.age}岁
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
                      <div className="bg-primary-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <Calendar className="w-4 h-4 text-primary-500" />
                          <span className="text-xs text-primary-600">加入时间</span>
                        </div>
                        <p className="font-semibold text-gray-900">
                          {formatDate(selectedStudent.createdAt)}
                        </p>
                      </div>

                      <div className="bg-accent-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <TrendingUp className="w-4 h-4 text-accent-500" />
                          <span className="text-xs text-accent-600">作品数量</span>
                        </div>
                        <p className="font-semibold text-gray-900">
                          {selectedStudent._count?.artworks || 0} 件
                        </p>
                      </div>

                      <div className="bg-success-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <MessageCircle className="w-4 h-4 text-success-500" />
                          <span className="text-xs text-success-600">家长反馈</span>
                        </div>
                        <p className="font-semibold text-gray-900">
                          {selectedStudent.feedbacks?.length || 0} 条
                        </p>
                      </div>
                    </div>

                    {selectedStudent.enrollments &&
                      selectedStudent.enrollments.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <h3 className="text-sm font-medium text-gray-700 mb-2">
                            在读课程
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {selectedStudent.enrollments.map((enrollment) => (
                              <span
                                key={enrollment.id}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm ${getEnrollmentStatusColor(
                                  enrollment.status
                                )}`}
                              >
                                {enrollment.course?.name || "未知课程"}
                                <span className="text-xs opacity-80">
                                  ({getEnrollmentStatusText(enrollment.status)})
                                </span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              </div>

              {(selectedStudent.artworks && selectedStudent.artworks.length > 0) && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    能力维度分析
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <SkillRadarChart
                        scores={getStudentAvgScores(selectedStudent)}
                        title={`${selectedStudent.name}的综合能力`}
                        height={280}
                      />
                    </div>
                    <div>
                      {getAllStudentsAvgScores() && (
                        <MultipleRadarChart
                          datasets={[
                            {
                              name: selectedStudent.name,
                              scores: getStudentAvgScores(selectedStudent),
                            },
                            {
                              name: "班级平均",
                              scores: getAllStudentsAvgScores()!,
                            },
                          ]}
                          title="与班级平均对比"
                          height={280}
                        />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mt-6">
                    {[
                      { key: "creativity", label: "创造力" },
                      { key: "technique", label: "技法" },
                      { key: "expression", label: "表现力" },
                      { key: "colorSense", label: "色彩感" },
                      { key: "composition", label: "构图" },
                      { key: "attention", label: "专注力" },
                    ].map(({ key, label }) => {
                      const scores = getStudentAvgScores(selectedStudent);
                      const value = scores[key as keyof typeof scores];
                      const percentage = (value / 100) * 100;

                      return (
                        <div key={key} className="text-center">
                          <div className="relative w-16 h-16 mx-auto mb-2">
                            <svg className="w-full h-full transform -rotate-90">
                              <circle
                                cx="32"
                                cy="32"
                                r="28"
                                fill="none"
                                stroke="#e5e7eb"
                                strokeWidth="4"
                              />
                              <circle
                                cx="32"
                                cy="32"
                                r="28"
                                fill="none"
                                stroke={
                                  value >= 85
                                    ? "#22c55e"
                                    : value >= 70
                                    ? "#0ea5e9"
                                    : "#f59e0b"
                                }
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeDasharray={`${percentage * 1.76} 176`}
                              />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-gray-900">
                              {value}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">{label}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedStudent.artworks && selectedStudent.artworks.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    作品时间轴 ({selectedStudent.artworks.length} 件)
                  </h3>
                  <ArtworkTimeline
                    artworks={selectedStudent.artworks}
                    onSelect={(artwork) => console.log("Select artwork:", artwork)}
                  />
                </div>
              )}

              {selectedStudent.feedbacks &&
                selectedStudent.feedbacks.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      家长反馈 ({selectedStudent.feedbacks.length} 条)
                    </h3>
                    <div className="space-y-4">
                      {selectedStudent.feedbacks.map((feedback) => (
                        <div
                          key={feedback.id}
                          className="bg-gray-50 rounded-lg p-4"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-1">
                              {feedback.rating && (
                                <div className="flex">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <span
                                      key={star}
                                      className={`text-lg ${
                                        star <= feedback.rating!
                                          ? "text-warning-400"
                                          : "text-gray-300"
                                      }`}
                                    >
                                      ★
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            <span className="text-xs text-gray-400">
                              {formatDateTime(feedback.createdAt)}
                            </span>
                          </div>
                          <p className="text-gray-700">{feedback.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <User className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                选择一个学员
              </h3>
              <p className="text-gray-500 max-w-sm mx-auto">
                请从左侧列表中选择一个学员，查看其详细的成长档案和作品时间轴
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
