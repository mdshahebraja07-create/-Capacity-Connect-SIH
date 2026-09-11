import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';
import {
  TrendingUp,
  BarChart3,
  Award,
  BookOpen,
  Target,
  Sparkles,
  CheckCircle2,
  Clock,
  ChevronRight,
  Compass,
  Layers,
  ArrowUpRight,
  Zap,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.tsx';
import { TraineeAnalyticsData, CompetencyGap } from '../../types.ts';

interface CourseProgressData {
  id: string;
  name: string;
  shortName: string;
  category: string;
  progress: number;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'NOT_STARTED';
  hoursStudied: number;
  totalHours: number;
  completedModules: number;
  totalModules: number;
}

interface SkillGrowthPoint {
  period: string;
  frontend: number;
  backend: number;
  cloud: number;
  systemDesign: number;
  devops: number;
  overallAverage: number;
}

interface CompetencyRadarPoint {
  subject: string;
  currentScore: number;
  targetScore: number;
  fullMark: number;
}

interface TraineeRechartsProgressVisualizerProps {
  enrollments?: any[];
  analytics?: TraineeAnalyticsData | null;
  gaps?: CompetencyGap[];
  onOpenPlayer?: (courseId: string) => void;
  onNavigateToCourses?: () => void;
}

type ViewMode = 'all' | 'courses' | 'skills' | 'radar';
type TimeWindow = '4w' | '8w' | 'all';

export const TraineeRechartsProgressVisualizer: React.FC<TraineeRechartsProgressVisualizerProps> = ({
  enrollments = [],
  analytics,
  gaps = [],
  onOpenPlayer,
  onNavigateToCourses,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [timeWindow, setTimeWindow] = useState<TimeWindow>('4w');
  const [selectedSkill, setSelectedSkill] = useState<string>('all');

  // Normalize / Prepare Course Completion Data
  const courseData: CourseProgressData[] = useMemo(() => {
    if (enrollments && enrollments.length > 0) {
      return enrollments.map((enr, idx) => {
        const title = enr.course_title || `Course ${idx + 1}`;
        const shortName = title.length > 24 ? title.substring(0, 22) + '...' : title;
        const progress = Math.min(100, Math.max(0, Number(enr.progress) || 0));
        const status =
          progress >= 100
            ? 'COMPLETED'
            : progress > 0
            ? 'IN_PROGRESS'
            : 'NOT_STARTED';
        const totalMod = 6;
        const compMod = Math.round((progress / 100) * totalMod);

        return {
          id: enr.course_id || enr.id || `course_${idx}`,
          name: title,
          shortName,
          category: enr.course_category || 'Full Stack Engineering',
          progress,
          status,
          hoursStudied: Math.round((progress / 100) * 20 * 10) / 10,
          totalHours: 20,
          completedModules: compMod,
          totalModules: totalMod,
        };
      });
    }

    // Default sample courses for realistic demonstration
    return [
      {
        id: 'c1',
        name: 'Enterprise Cloud Architecture & Resilient Systems',
        shortName: 'Cloud Architecture',
        category: 'Cloud & Infrastructure',
        progress: 88,
        status: 'IN_PROGRESS',
        hoursStudied: 18.5,
        totalHours: 24.0,
        completedModules: 5,
        totalModules: 6,
      },
      {
        id: 'c2',
        name: 'Modern Full-Stack React & TypeScript Mastery',
        shortName: 'React & TypeScript',
        category: 'Frontend Engineering',
        progress: 100,
        status: 'COMPLETED',
        hoursStudied: 22.0,
        totalHours: 22.0,
        completedModules: 8,
        totalModules: 8,
      },
      {
        id: 'c3',
        name: 'Production Kubernetes & GitOps Automation',
        shortName: 'Kubernetes & GitOps',
        category: 'DevOps & SRE',
        progress: 62,
        status: 'IN_PROGRESS',
        hoursStudied: 11.2,
        totalHours: 18.0,
        completedModules: 4,
        totalModules: 6,
      },
      {
        id: 'c4',
        name: 'High-Throughput Node.js & Distributed Caching',
        shortName: 'Node.js & Caching',
        category: 'Backend Engineering',
        progress: 45,
        status: 'IN_PROGRESS',
        hoursStudied: 8.0,
        totalHours: 16.0,
        completedModules: 2,
        totalModules: 5,
      },
    ];
  }, [enrollments]);

  // Skill Growth Trends Data (Time Series for Area & Line Chart)
  const skillGrowthData: SkillGrowthPoint[] = useMemo(() => {
    if (timeWindow === '8w') {
      return [
        { period: 'Week 1', frontend: 40, backend: 32, cloud: 25, systemDesign: 20, devops: 22, overallAverage: 28 },
        { period: 'Week 2', frontend: 48, backend: 38, cloud: 30, systemDesign: 26, devops: 28, overallAverage: 34 },
        { period: 'Week 3', frontend: 55, backend: 46, cloud: 39, systemDesign: 35, devops: 34, overallAverage: 42 },
        { period: 'Week 4', frontend: 63, backend: 54, cloud: 48, systemDesign: 44, devops: 42, overallAverage: 50 },
        { period: 'Week 5', frontend: 70, backend: 62, cloud: 55, systemDesign: 52, devops: 49, overallAverage: 58 },
        { period: 'Week 6', frontend: 78, backend: 69, cloud: 64, systemDesign: 60, devops: 57, overallAverage: 66 },
        { period: 'Week 7', frontend: 85, backend: 76, cloud: 72, systemDesign: 68, devops: 64, overallAverage: 73 },
        { period: 'Current', frontend: 92, backend: 82, cloud: 78, systemDesign: 75, devops: 70, overallAverage: 79 },
      ];
    }

    if (timeWindow === 'all') {
      return [
        { period: 'Month 1', frontend: 35, backend: 28, cloud: 20, systemDesign: 18, devops: 15, overallAverage: 23 },
        { period: 'Month 2', frontend: 58, backend: 48, cloud: 42, systemDesign: 38, devops: 35, overallAverage: 44 },
        { period: 'Month 3', frontend: 76, backend: 68, cloud: 62, systemDesign: 58, devops: 54, overallAverage: 64 },
        { period: 'Current', frontend: 92, backend: 82, cloud: 78, systemDesign: 75, devops: 70, overallAverage: 79 },
      ];
    }

    // Default 4 Weeks
    return [
      { period: 'W-3 (Baseline)', frontend: 65, backend: 55, cloud: 48, systemDesign: 45, devops: 42, overallAverage: 51 },
      { period: 'W-2 (Drills)', frontend: 74, backend: 65, cloud: 58, systemDesign: 55, devops: 52, overallAverage: 61 },
      { period: 'W-1 (Projects)', frontend: 84, backend: 74, cloud: 69, systemDesign: 66, devops: 61, overallAverage: 71 },
      { period: 'Current Week', frontend: 92, backend: 82, cloud: 78, systemDesign: 75, devops: 70, overallAverage: 79 },
    ];
  }, [timeWindow]);

  // Competency Radar Data
  const radarData: CompetencyRadarPoint[] = useMemo(() => {
    if (gaps && gaps.length >= 3) {
      return gaps.slice(0, 6).map((g) => ({
        subject: g.competency_name || 'Skill',
        currentScore: Math.round(g.current_score || 50),
        targetScore: Math.round(g.target_score || 85),
        fullMark: 100,
      }));
    }

    return [
      { subject: 'Frontend Dev', currentScore: 92, targetScore: 90, fullMark: 100 },
      { subject: 'Backend APIs', currentScore: 82, targetScore: 85, fullMark: 100 },
      { subject: 'Cloud & Infra', currentScore: 78, targetScore: 80, fullMark: 100 },
      { subject: 'System Design', currentScore: 75, targetScore: 85, fullMark: 100 },
      { subject: 'DevOps & CI', currentScore: 70, targetScore: 75, fullMark: 100 },
      { subject: 'DB Architecture', currentScore: 84, targetScore: 80, fullMark: 100 },
    ];
  }, [gaps]);

  // Aggregate Stats
  const stats = useMemo(() => {
    const totalCount = courseData.length;
    const completedCount = courseData.filter((c) => c.status === 'COMPLETED').length;
    const avgProgress =
      totalCount > 0
        ? Math.round(courseData.reduce((acc, c) => acc + c.progress, 0) / totalCount)
        : 0;
    const latestOverallSkill =
      skillGrowthData.length > 0
        ? skillGrowthData[skillGrowthData.length - 1].overallAverage
        : 79;
    const baselineOverallSkill =
      skillGrowthData.length > 0 ? skillGrowthData[0].overallAverage : 51;
    const skillGain = Math.max(0, latestOverallSkill - baselineOverallSkill);

    return {
      totalCount,
      completedCount,
      inProgressCount: totalCount - completedCount,
      avgProgress,
      latestOverallSkill,
      skillGain,
    };
  }, [courseData, skillGrowthData]);

  // Chart styling constants adapted to theme
  const gridStroke = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)';
  const textMuted = isDark ? '#94a3b8' : '#64748b';

  // Custom Tooltip for Course Completion Bar Chart
  const CourseTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data: CourseProgressData = payload[0].payload;
      return (
        <div
          className={`p-3.5 rounded-2xl border shadow-2xl backdrop-blur-xl text-xs max-w-xs transition-all ${
            isDark
              ? 'bg-slate-900/95 border-slate-700/80 text-white'
              : 'bg-white/95 border-slate-200 text-slate-900'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-slate-500/20">
            <span className="font-bold text-xs truncate">{data.name}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono border shrink-0 ${
                data.status === 'COMPLETED'
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                  : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
              }`}
            >
              {data.status === 'COMPLETED' ? 'Certified' : 'In Progress'}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Completion:</span>
              <span className="font-extrabold font-mono text-emerald-400 text-sm">
                {data.progress}%
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Modules:</span>
              <span className="font-mono">
                {data.completedModules} of {data.totalModules} Completed
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Study Time:</span>
              <span className="font-mono">
                {data.hoursStudied} / {data.totalHours} hrs
              </span>
            </div>
            <div className="pt-1.5 border-t border-slate-500/10 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Benchmark Threshold:</span>
              <span className="text-amber-400 font-bold">80% Pass</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // Custom Tooltip for Skill Growth Area Chart
  const SkillGrowthTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          className={`p-3.5 rounded-2xl border shadow-2xl backdrop-blur-xl text-xs min-w-[200px] transition-all ${
            isDark
              ? 'bg-slate-900/95 border-slate-700/80 text-white'
              : 'bg-white/95 border-slate-200 text-slate-900'
          }`}
        >
          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-500/20 font-bold">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
              <span>{label}</span>
            </span>
            <span className="text-[10px] text-emerald-400 font-mono font-bold">
              Skill Score (0-100)
            </span>
          </div>

          <div className="space-y-1.5">
            {payload.map((entry: any, index: number) => (
              <div key={`item-${index}`} className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.name}:
                </span>
                <span className="font-mono font-extrabold" style={{ color: entry.color }}>
                  {entry.value}/100
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      id="trainee-recharts-progress-visualizer"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`rounded-3xl border p-6 sm:p-8 transition-all shadow-xl backdrop-blur-xl mb-8 ${
        isDark
          ? 'bg-white/5 border-white/10 text-white'
          : 'bg-white border-slate-200/90 text-slate-900 shadow-slate-200/40'
      }`}
    >
      {/* Header Bar with Key Highlights & Tabs */}
      <div
        className={`flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8 pb-6 border-b ${
          isDark ? 'border-white/10' : 'border-slate-100'
        }`}
      >
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30 font-mono flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Recharts Analytics Engine
            </span>
            <span className={`text-xs font-mono ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
              Course Completion & Skill Growth Dynamics
            </span>
          </div>
          <h2
            className={`text-xl sm:text-2xl font-bold tracking-tight ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Course Completion & Skill Growth Trends
          </h2>
          <p
            className={`text-xs mt-1 max-w-2xl leading-relaxed ${
              isDark ? 'text-white/60' : 'text-slate-600'
            }`}
          >
            Real-time interactive visualizations comparing your curriculum completion percentages
            against multi-dimensional competency growth trajectories.
          </p>
        </div>

        {/* View Switchers */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mode Selector */}
          <div
            className={`p-1 rounded-2xl border flex items-center gap-1 ${
              isDark ? 'bg-black/30 border-white/10' : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              id="progress-view-all"
              type="button"
              onClick={() => setViewMode('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'all'
                  ? isDark
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                    : 'bg-white text-blue-600 shadow-md font-bold'
                  : isDark
                  ? 'text-white/60 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Overview</span>
            </button>

            <button
              id="progress-view-courses"
              type="button"
              onClick={() => setViewMode('courses')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'courses'
                  ? isDark
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                    : 'bg-white text-blue-600 shadow-md font-bold'
                  : isDark
                  ? 'text-white/60 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Completion %</span>
            </button>

            <button
              id="progress-view-skills"
              type="button"
              onClick={() => setViewMode('skills')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'skills'
                  ? isDark
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                    : 'bg-white text-blue-600 shadow-md font-bold'
                  : isDark
                  ? 'text-white/60 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Skill Growth</span>
            </button>

            <button
              id="progress-view-radar"
              type="button"
              onClick={() => setViewMode('radar')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'radar'
                  ? isDark
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                    : 'bg-white text-blue-600 shadow-md font-bold'
                  : isDark
                  ? 'text-white/60 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Competency Radar</span>
            </button>
          </div>

          {/* Timeframe Window (active for skill trends) */}
          {(viewMode === 'all' || viewMode === 'skills') && (
            <div
              className={`p-1 rounded-2xl border flex items-center gap-1 ${
                isDark ? 'bg-black/30 border-white/10' : 'bg-slate-100 border-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={() => setTimeWindow('4w')}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  timeWindow === '4w'
                    ? isDark
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-900 shadow-sm font-bold'
                    : isDark
                    ? 'text-white/50 hover:text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                4 Weeks
              </button>
              <button
                type="button"
                onClick={() => setTimeWindow('8w')}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  timeWindow === '8w'
                    ? isDark
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-900 shadow-sm font-bold'
                    : isDark
                    ? 'text-white/50 hover:text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                8 Weeks
              </button>
              <button
                type="button"
                onClick={() => setTimeWindow('all')}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  timeWindow === 'all'
                    ? isDark
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-900 shadow-sm font-bold'
                    : isDark
                    ? 'text-white/50 hover:text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                All Time
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Highlights Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {/* Metric 1: Average Curriculum Completion */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className={`p-4 rounded-2xl border transition-all ${
            isDark
              ? 'bg-white/[0.03] border-white/10 hover:border-emerald-500/40'
              : 'bg-emerald-50/60 border-emerald-100 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-medium ${isDark ? 'text-white/60' : 'text-slate-600'}`}>
              Avg. Completion
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-extrabold tracking-tight font-mono ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {stats.avgProgress}%
            </span>
            <span className="text-[11px] font-semibold text-emerald-400 flex items-center">
              <ArrowUpRight className="w-3 h-3" />
              {stats.completedCount}/{stats.totalCount} Certified
            </span>
          </div>
          <p className={`text-[11px] mt-1 ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
            Target threshold: 80% passing
          </p>
        </motion.div>

        {/* Metric 2: Skill Growth Index */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16 }}
          className={`p-4 rounded-2xl border transition-all ${
            isDark
              ? 'bg-white/[0.03] border-white/10 hover:border-blue-500/40'
              : 'bg-blue-50/60 border-blue-100 hover:border-blue-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-medium ${isDark ? 'text-white/60' : 'text-slate-600'}`}>
              Skill Mastery Level
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-extrabold tracking-tight font-mono ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {stats.latestOverallSkill}/100
            </span>
            <span className="text-[11px] font-semibold text-blue-400 flex items-center">
              <ArrowUpRight className="w-3 h-3" />
              +{stats.skillGain} pts gain
            </span>
          </div>
          <p className={`text-[11px] mt-1 ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
            Demonstrated competency index
          </p>
        </motion.div>

        {/* Metric 3: Active Curriculum Tracks */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.24 }}
          className={`p-4 rounded-2xl border transition-all ${
            isDark
              ? 'bg-white/[0.03] border-white/10 hover:border-indigo-500/40'
              : 'bg-indigo-50/60 border-indigo-100 hover:border-indigo-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-medium ${isDark ? 'text-white/60' : 'text-slate-600'}`}>
              Enrolled Tracks
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-extrabold tracking-tight font-mono ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {stats.totalCount} Courses
            </span>
            <span
              className={`text-[11px] font-semibold ${
                isDark ? 'text-indigo-300' : 'text-indigo-600'
              }`}
            >
              {stats.inProgressCount} in flight
            </span>
          </div>
          <p className={`text-[11px] mt-1 ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
            Cross-discipline learning
          </p>
        </motion.div>

        {/* Metric 4: Credential Readiness */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.32 }}
          className={`p-4 rounded-2xl border transition-all ${
            isDark
              ? 'bg-white/[0.03] border-white/10 hover:border-amber-500/40'
              : 'bg-amber-50/60 border-amber-100 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-medium ${isDark ? 'text-white/60' : 'text-slate-600'}`}>
              Credential Readiness
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-extrabold tracking-tight font-mono ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              High
            </span>
            <span className="text-[11px] font-semibold text-amber-400 flex items-center gap-0.5">
              <Zap className="w-3 h-3" />
              Verified
            </span>
          </div>
          <p className={`text-[11px] mt-1 ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
            Eligible for Digital Badges
          </p>
        </motion.div>
      </div>

      {/* Primary Chart Canvas */}
      <div className="space-y-8">
        <AnimatePresence mode="wait">
          {/* SECTION 1: Course Completion Percentages Bar Chart */}
          {(viewMode === 'all' || viewMode === 'courses') && (
            <motion.div
              key="view-section-courses"
              initial={{ opacity: 0, y: 22, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className={`p-5 sm:p-6 rounded-2xl border transition-all ${
                isDark ? 'bg-black/20 border-white/10' : 'bg-slate-50/80 border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-sm sm:text-base font-bold text-white dark:text-white text-slate-900">
                      Course Completion Percentages
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 font-mono">
                      BarChart
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                    Visualizes completion progress for each curriculum track against the 80% certification line.
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" />
                    <span className="text-[11px] font-medium">100% Completed</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-blue-500 inline-block" />
                    <span className="text-[11px] font-medium">In Progress</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-amber-400 font-mono text-[11px]">
                    <span className="w-3 h-0.5 bg-amber-400 inline-block" />
                    <span>80% Passing</span>
                  </div>
                </div>
              </div>

              {/* Recharts BarChart */}
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={courseData}
                    margin={{ top: 10, right: 25, left: 0, bottom: 25 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis
                      dataKey="shortName"
                      stroke={textMuted}
                      fontSize={11}
                      tickLine={false}
                      interval={0}
                      angle={-10}
                      textAnchor="end"
                    />
                    <YAxis
                      stroke={textMuted}
                      fontSize={11}
                      tickLine={false}
                      domain={[0, 100]}
                      unit="%"
                    />
                    <Tooltip content={<CourseTooltip />} />
                    <ReferenceLine
                      y={80}
                      stroke="#f59e0b"
                      strokeDasharray="4 4"
                      strokeWidth={2}
                      label={{
                        value: '80% Benchmark',
                        position: 'insideTopRight',
                        fill: '#f59e0b',
                        fontSize: 10,
                        fontWeight: 'bold',
                      }}
                    />
                    <Bar
                      dataKey="progress"
                      name="Completion %"
                      radius={[8, 8, 0, 0]}
                      isAnimationActive={true}
                      animationDuration={1300}
                      animationEasing="ease-out"
                      animationBegin={150}
                    >
                      {courseData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            entry.progress >= 100
                              ? '#10b981' // Emerald
                              : entry.progress >= 75
                              ? '#3b82f6' // Blue
                              : entry.progress >= 50
                              ? '#6366f1' // Indigo
                              : '#8b5cf6' // Purple
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Mini Course Cards Row */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {courseData.map((c, i) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.2 + i * 0.05 }}
                    className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                      isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-xs'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] text-slate-400 font-mono truncate max-w-[120px]">
                          {c.category}
                        </span>
                        <span
                          className={`text-[10px] font-bold font-mono ${
                            c.progress >= 100
                              ? 'text-emerald-400'
                              : c.progress >= 80
                              ? 'text-blue-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {c.progress}%
                        </span>
                      </div>
                      <h4 className="text-xs font-bold leading-tight line-clamp-1">{c.name}</h4>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-500/10 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-mono">
                        {c.completedModules}/{c.totalModules} modules
                      </span>
                      {onOpenPlayer && (
                        <button
                          type="button"
                          onClick={() => onOpenPlayer(c.id)}
                          className="text-[10px] font-bold text-blue-400 hover:text-blue-300 flex items-center gap-0.5"
                        >
                          <span>Resume</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* SECTION 2: Skill Growth Trends Area & Multi-Line Chart */}
          {(viewMode === 'all' || viewMode === 'skills') && (
            <motion.div
              key="view-section-skills"
              initial={{ opacity: 0, y: 22, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.55, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={`p-5 sm:p-6 rounded-2xl border transition-all ${
                isDark ? 'bg-black/20 border-white/10' : 'bg-slate-50/80 border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-400" />
                    <h3 className="text-sm sm:text-base font-bold text-white dark:text-white text-slate-900">
                      Skill Growth Trends & Competency Acceleration
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-400 font-mono">
                      Area & Multi-Line
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                    Tracks multi-week score progression across core technical domains.
                  </p>
                </div>

                {/* Skill Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {['all', 'frontend', 'backend', 'cloud', 'systemDesign'].map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedSkill(key)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all capitalize ${
                        selectedSkill === key
                          ? 'bg-blue-600 text-white shadow-sm'
                          : isDark
                          ? 'bg-white/5 text-white/60 hover:text-white'
                          : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                      }`}
                    >
                      {key === 'all' ? 'All Skills' : key === 'systemDesign' ? 'System Design' : key}
                    </button>
                  ))}
                </div>
              </div>

              {/* Recharts Area / Multi-Line Chart */}
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={skillGrowthData}
                    margin={{ top: 10, right: 25, left: 0, bottom: 10 }}
                  >
                    <defs>
                      <linearGradient id="gradOverall" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="gradFrontend" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis
                      dataKey="period"
                      stroke={textMuted}
                      fontSize={11}
                      tickLine={false}
                    />
                    <YAxis
                      stroke={textMuted}
                      fontSize={11}
                      tickLine={false}
                      domain={[0, 100]}
                      unit=" pts"
                    />
                    <Tooltip content={<SkillGrowthTooltip />} />
                    <Legend
                      verticalAlign="top"
                      align="right"
                      wrapperStyle={{ paddingBottom: 12, fontSize: 11 }}
                    />

                    {(selectedSkill === 'all' || selectedSkill === 'frontend') && (
                      <Area
                        type="monotone"
                        dataKey="frontend"
                        name="Frontend (React/TS)"
                        stroke="#10b981"
                        fillOpacity={1}
                        fill="url(#gradFrontend)"
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: '#10b981' }}
                        isAnimationActive={true}
                        animationDuration={1400}
                        animationEasing="ease-out"
                        animationBegin={150}
                      />
                    )}

                    {(selectedSkill === 'all' || selectedSkill === 'backend') && (
                      <Line
                        type="monotone"
                        dataKey="backend"
                        name="Backend (Node/SQL)"
                        stroke="#6366f1"
                        strokeWidth={2}
                        dot={{ r: 3, fill: '#6366f1' }}
                        isAnimationActive={true}
                        animationDuration={1500}
                        animationEasing="ease-out"
                        animationBegin={250}
                      />
                    )}

                    {(selectedSkill === 'all' || selectedSkill === 'cloud') && (
                      <Line
                        type="monotone"
                        dataKey="cloud"
                        name="Cloud & Infra"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        dot={{ r: 3, fill: '#f59e0b' }}
                        isAnimationActive={true}
                        animationDuration={1500}
                        animationEasing="ease-out"
                        animationBegin={300}
                      />
                    )}

                    {(selectedSkill === 'all' || selectedSkill === 'systemDesign') && (
                      <Line
                        type="monotone"
                        dataKey="systemDesign"
                        name="System Design"
                        stroke="#ec4899"
                        strokeWidth={2}
                        dot={{ r: 3, fill: '#ec4899' }}
                        isAnimationActive={true}
                        animationDuration={1600}
                        animationEasing="ease-out"
                        animationBegin={350}
                      />
                    )}

                    {selectedSkill === 'all' && (
                      <Line
                        type="monotone"
                        dataKey="overallAverage"
                        name="Overall Trainee Index"
                        stroke="#38bdf8"
                        strokeWidth={3}
                        strokeDasharray="4 4"
                        dot={{ r: 4, fill: '#38bdf8' }}
                        isAnimationActive={true}
                        animationDuration={1600}
                        animationEasing="ease-out"
                        animationBegin={400}
                      />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}

          {/* SECTION 3: Competency Radar Mastery Chart */}
          {(viewMode === 'all' || viewMode === 'radar') && (
            <motion.div
              key="view-section-radar"
              initial={{ opacity: 0, y: 22, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.55, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={`p-5 sm:p-6 rounded-2xl border transition-all ${
                isDark ? 'bg-black/20 border-white/10' : 'bg-slate-50/80 border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-purple-400" />
                    <h3 className="text-sm sm:text-base font-bold text-white dark:text-white text-slate-900">
                      Competency Radar: Current Level vs Target Mastery
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-400 font-mono">
                      RadarChart
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                    Multi-axial spider radar contrasting your verified competencies against employer benchmark levels.
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-blue-500 inline-block" />
                    <span>Current Competency</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-purple-500 inline-block" />
                    <span>Target Industry Level</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Radar Canvas */}
                <div className="lg:col-span-8 h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart outerRadius="75%" data={radarData}>
                      <PolarGrid stroke={gridStroke} />
                      <PolarAngleAxis
                        dataKey="subject"
                        stroke={textMuted}
                        tick={{ fill: textMuted, fontSize: 11 }}
                      />
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, 100]}
                        stroke={textMuted}
                        tick={{ fill: textMuted, fontSize: 10 }}
                      />
                      <Radar
                        name="Current Score"
                        dataKey="currentScore"
                        stroke="#3b82f6"
                        fill="#3b82f6"
                        fillOpacity={0.4}
                        isAnimationActive={true}
                        animationDuration={1300}
                        animationEasing="ease-out"
                        animationBegin={200}
                      />
                      <Radar
                        name="Target Benchmark"
                        dataKey="targetScore"
                        stroke="#a855f7"
                        fill="#a855f7"
                        fillOpacity={0.2}
                        isAnimationActive={true}
                        animationDuration={1500}
                        animationEasing="ease-out"
                        animationBegin={350}
                      />
                      <Legend
                        verticalAlign="bottom"
                        wrapperStyle={{ paddingTop: 10, fontSize: 11 }}
                      />
                      <Tooltip
                        content={({ active, payload }: any) => {
                          if (active && payload && payload.length) {
                            const pt = payload[0].payload;
                            return (
                              <div
                                className={`p-3 rounded-xl border shadow-xl text-xs ${
                                  isDark
                                    ? 'bg-slate-900 border-slate-700 text-white'
                                    : 'bg-white border-slate-200 text-slate-900'
                                }`}
                              >
                                <div className="font-bold mb-1.5 text-blue-400">{pt.subject}</div>
                                <div className="flex justify-between gap-4">
                                  <span className="text-slate-400">Current:</span>
                                  <span className="font-mono font-bold text-blue-400">
                                    {pt.currentScore}/100
                                  </span>
                                </div>
                                <div className="flex justify-between gap-4">
                                  <span className="text-slate-400">Target:</span>
                                  <span className="font-mono font-bold text-purple-400">
                                    {pt.targetScore}/100
                                  </span>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                {/* Radar Breakdown Insights */}
                <div className="lg:col-span-4 space-y-3">
                  <div
                    className={`p-4 rounded-2xl border ${
                      isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold mb-1 text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Exceeding Benchmark</span>
                    </div>
                    <p className={`text-xs ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                      <strong>Frontend Dev (92/90)</strong> and <strong>DB Architecture (84/80)</strong> are at or above senior hiring criteria.
                    </p>
                  </div>

                  <div
                    className={`p-4 rounded-2xl border ${
                      isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold mb-1 text-amber-400">
                      <Target className="w-3.5 h-3.5" />
                      <span>Next Milestone Focus</span>
                    </div>
                    <p className={`text-xs ${isDark ? 'text-white/70' : 'text-slate-600'}`}>
                      <strong>System Design (75/85)</strong> has a 10-point gap. Complete the upcoming architectural pattern modules to close this gap.
                    </p>
                  </div>

                  {onNavigateToCourses && (
                    <button
                      type="button"
                      onClick={onNavigateToCourses}
                      className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center justify-center gap-2 shadow-sm"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Explore Targeted Modules</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
