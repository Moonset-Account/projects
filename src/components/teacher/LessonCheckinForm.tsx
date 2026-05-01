'use client';

import { useState } from 'react';
import { LessonStatus } from '@prisma/client';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge, HourTypeBadge } from '@/components/ui/Badge';
import { cn, formatDate } from '@/lib/utils';
import { mockStudents, mockPackages, mockCourses } from '@/lib/mockData';
import { Student, Course, LessonPackage } from '@/types';

interface LessonCheckinFormProps {
  onSuccess?: () => void;
}

export function LessonCheckinForm({ onSuccess }: LessonCheckinFormProps) {
  const [step, setStep] = useState<'select' | 'fill'>('select');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<LessonPackage | null>(null);
  const [status, setStatus] = useState<LessonStatus>(LessonStatus.COMPLETED);
  const [useBonusHours, setUseBonusHours] = useState(false);
  const [notes, setNotes] = useState('');
  const [lessonDate, setLessonDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const studentPackages = selectedStudent
    ? mockPackages.filter(p => p.studentId === selectedStudent.id)
    : [];

  const handleStudentSelect = (student: Student) => {
    setSelectedStudent(student);
    setSelectedCourse(null);
    setSelectedPackage(null);
  };

  const handleCourseSelect = (course: Course) => {
    setSelectedCourse(course);
    const pkg = studentPackages.find(p => p.courseId === course.id);
    setSelectedPackage(pkg || null);
  };

  const handleNext = () => {
    if (selectedStudent && selectedCourse) {
      setStep('fill');
    }
  };

  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      alert('消课成功！');
      resetForm();
      onSuccess?.();
    }, 1000);
  };

  const resetForm = () => {
    setStep('select');
    setSelectedStudent(null);
    setSelectedCourse(null);
    setSelectedPackage(null);
    setStatus(LessonStatus.COMPLETED);
    setUseBonusHours(false);
    setNotes('');
    setLessonDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <Card className="shadow-lg">
      <CardHeader title="一键消课" subtitle="快速记录学生上课情况" />
      <CardContent>
        {step === 'select' ? (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                选择学生
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {mockStudents.map((student) => (
                  <button
                    key={student.id}
                    onClick={() => handleStudentSelect(student)}
                    className={cn(
                      'flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left',
                      selectedStudent?.id === student.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    )}
                  >
                    <img
                      src={student.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}
                      alt={student.name}
                      className="w-12 h-12 rounded-full"
                    />
                    <div>
                      <p className="font-medium text-gray-900">{student.name}</p>
                      <p className="text-sm text-gray-500">
                        {mockPackages.filter(p => p.studentId === student.id).length} 个课程
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {selectedStudent && (
              <div className="animate-fade-in">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  选择课程
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {studentPackages.map((pkg) => {
                    const course = mockCourses.find(c => c.id === pkg.courseId);
                    if (!course) return null;
                    return (
                      <button
                        key={pkg.id}
                        onClick={() => handleCourseSelect(course)}
                        className={cn(
                          'p-4 rounded-xl border-2 transition-all text-left',
                          selectedCourse?.id === course.id
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        )}
                      >
                        <p className="font-medium text-gray-900 mb-2">{course.name}</p>
                        <div className="flex flex-wrap gap-2">
                          <HourTypeBadge type="regular" count={pkg.remainingRegularHours} />
                          <HourTypeBadge type="bonus" count={pkg.remainingBonusHours} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedCourse && (
              <div className="flex justify-end animate-fade-in">
                <Button onClick={handleNext}>继续填写</Button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
              <img
                src={selectedStudent?.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}
                alt={selectedStudent?.name}
                className="w-14 h-14 rounded-full"
              />
              <div className="flex-1">
                <p className="font-medium text-gray-900">{selectedStudent?.name}</p>
                <p className="text-sm text-gray-500">{selectedCourse?.name}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setStep('select')}>
                更换
              </Button>
            </div>

            {selectedPackage && (
              <div className="p-4 border border-gray-200 rounded-xl">
                <p className="text-sm font-medium text-gray-700 mb-3">当前课时包状态</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-primary-50 rounded-lg">
                    <p className="text-2xl font-bold text-primary-600">
                      {selectedPackage.remainingRegularHours}
                    </p>
                    <p className="text-xs text-gray-600">常规课时剩余</p>
                  </div>
                  <div className="text-center p-3 bg-accent-50 rounded-lg">
                    <p className="text-2xl font-bold text-accent-600">
                      {selectedPackage.remainingBonusHours}
                    </p>
                    <p className="text-xs text-gray-600">赠送课时剩余</p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  上课日期
                </label>
                <input
                  type="date"
                  value={lessonDate}
                  onChange={(e) => setLessonDate(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  课程状态
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as LessonStatus)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                >
                  <option value={LessonStatus.COMPLETED}>已完成（正常消课）</option>
                  <option value={LessonStatus.LEAVE}>请假</option>
                  <option value={LessonStatus.MAKEUP}>补课</option>
                </select>
              </div>
            </div>

            {status === LessonStatus.COMPLETED && selectedPackage && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  扣课时类型
                </label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setUseBonusHours(false)}
                    className={cn(
                      'flex-1 p-4 rounded-xl border-2 text-left transition-all',
                      !useBonusHours
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                    disabled={selectedPackage.remainingRegularHours <= 0}
                  >
                    <p className="font-medium text-gray-900">扣常规课时</p>
                    <p className="text-sm text-gray-500">
                      剩余 {selectedPackage.remainingRegularHours} 节
                    </p>
                  </button>
                  {selectedPackage.remainingBonusHours > 0 && (
                    <button
                      onClick={() => setUseBonusHours(true)}
                      className={cn(
                        'flex-1 p-4 rounded-xl border-2 text-left transition-all',
                        useBonusHours
                          ? 'border-accent-500 bg-accent-50'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      <p className="font-medium text-gray-900">扣赠送课时</p>
                      <p className="text-sm text-gray-500">
                        剩余 {selectedPackage.remainingBonusHours} 节
                      </p>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                课后备注
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="记录本节课的学习内容、进步点、需要改进的地方以及作业..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                视频附件
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-primary-400 transition-colors cursor-pointer">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                <p className="mt-2 text-sm text-gray-600">点击上传或拖拽视频文件</p>
                <p className="text-xs text-gray-400">支持 MP4、MOV 格式</p>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setStep('select')} className="flex-1">
                上一步
              </Button>
              <Button onClick={handleSubmit} isLoading={isSubmitting} className="flex-1">
                确认消课
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
