export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  avatar_url?: string;
  bio?: string;
  created_at: string;
}

export interface Problem {
  id: number;
  title: string;
  slug: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic_id?: number;
  topic_name?: string;
  score: number;
  constraints?: string;
  input_format?: string;
  output_format?: string;
  examples?: string;
  hints?: string;
  editorial?: string;
  supported_languages: string;
  solve_count: number;
  attempt_count: number;
  is_active: boolean;
  user_status?: string | null;
  is_bookmarked?: boolean;
  created_at: string;
  test_cases?: TestCase[];
}

export interface Topic {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  problem_count: number;
  display_order: number;
}

export interface TestCase {
  id: number;
  problem_id: number;
  input: string;
  expected_output: string;
  is_sample: boolean;
  display_order: number;
}

export interface Submission {
  id: number;
  user_id: number;
  problem_id: number;
  language: string;
  code: string;
  status: string;
  runtime_ms?: number;
  memory_kb?: number;
  score: number;
  test_cases_passed: number;
  total_test_cases: number;
  error_message?: string;
  created_at: string;
}

export interface RecentSubmissionItem {
  id: number;
  problem_id: number;
  problem_title: string;
  problem_slug?: string | null;
  language: string;
  status: string;
  runtime_ms: number;
  score: number;
  created_at?: string | null;
}

export interface RecommendedProblem {
  id: number;
  title: string;
  slug: string;
  difficulty: string;
  score: number;
  topic_name: string;
}

export interface DashboardStats {
  total_solved: number;
  total_problems?: number;
  total_score: number;
  easy_solved: number;
  medium_solved: number;
  hard_solved: number;
  current_streak: number;
  longest_streak: number;
  total_submissions: number;
  acceptance_rate: number;
  badges_earned?: number;
  bookmarks_count?: number;
  topic_progress: TopicProgress[];
  recent_submissions?: RecentSubmissionItem[];
  recommended_problems?: RecommendedProblem[];
}

export interface TopicProgress {
  topic: string;
  slug?: string;
  solved: number;
  total: number;
  percentage: number;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  username: string;
  avatar_url?: string;
  total_score: number;
  problems_solved: number;
  current_streak: number;
}

export interface Badge {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  criteria_type?: string;
  criteria_value?: number;
  earned: boolean;
  earned_at?: string | null;
}

export interface BookmarkItem {
  id: number;
  title: string;
  slug: string;
  difficulty: string;
  score?: number;
  topic_name?: string;
  user_status?: string | null;
}

export interface StudyPlan {
  id: number;
  user_id: number;
  title: string;
  description?: string;
  start_date: string;
  end_date: string;
  status: string;
  tasks: StudyPlanTask[];
  created_at: string;
}

export interface StudyPlanTask {
  id: number;
  title: string;
  description?: string;
  week: number;
  day: number;
  problem_id?: number;
  is_completed: boolean;
  completed_at?: string;
}

export interface RunResult {
  output: string;
  error?: string;
  runtime_ms: number;
}

export interface SubmissionResult {
  id: number;
  status: string;
  runtime_ms?: number;
  memory_kb?: number;
  score: number;
  test_cases_passed: number;
  total_test_cases: number;
  test_results?: TestCaseResultItem[];
  error_message?: string;
}

export interface TestCaseResultItem {
  input: string;
  expected_output: string;
  actual_output: string;
  passed: boolean;
  is_sample?: boolean;
}

export interface LanguageInfo {
  id: string;
  name: string;
  available: boolean;
}

export interface ProblemFilters {
  topic?: string;
  difficulty?: string;
  status?: string;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}
