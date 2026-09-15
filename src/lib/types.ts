export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type ContentType = 'video' | 'pdf' | 'slides';

export type TriggerType = 'timestamp_seconds' | 'page_number' | 'end_of_lesson';

export type ModuleProgressStatus = 'not_started' | 'in_progress' | 'completed' | 'needs_review';

export const ADMIN_EMAIL = 'and.dpsh@gmail.com';

export interface Profile {
  id: string;
  email: string;
  full_name?: string | null;
  avatar_url?: string | null;
  experience_level?: ExperienceLevel | null;
  role?: 'admin' | 'learner';
  created_at: string;
  updated_at: string;
}

export interface Track {
  id: string;
  title: string;
  slug: string;
  description: string;
  order_index: number;
  created_at: string;
  sub_groups?: SubGroup[];
}

export interface SubGroup {
  id: string;
  track_id: string;
  title: string;
  slug: string;
  description: string;
  order_index: number;
  created_at: string;
  modules?: Module[];
}

export interface Module {
  id: string;
  sub_group_id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: ExperienceLevel;
  prerequisite_module_id?: string | null;
  order_index: number;
  created_at: string;
  lessons?: Lesson[];
  // Computed / Joined fields
  progress?: UserModuleProgress | null;
  is_locked?: boolean;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  content_type: ContentType;
  source_url: string;
  extracted_text?: string | null;
  order_index: number;
  created_at: string;
  checkpoint_questions?: CheckpointQuestion[];
}

export interface CheckpointQuestion {
  id: string;
  lesson_id: string;
  trigger_type: TriggerType;
  trigger_value: number; // seconds for video or page number for PDF/slides
  question: string;
  options: string[]; // 4 options
  correct_answer_index: number; // 0-3
  explanation: string;
  created_at: string;
}

export interface UserModuleProgress {
  id: string;
  user_id: string;
  module_id: string;
  status: ModuleProgressStatus;
  score: number; // percentage (0.00 - 100.00)
  completed_at?: string | null;
  updated_at: string;
}

export interface UserQuizAttempt {
  id: string;
  user_id: string;
  question_id: string;
  selected_option: number;
  is_correct: boolean;
  attempt_number: number;
  created_at: string;
}

export interface QuizGenerationPayload {
  lessonId: string;
  contentType: ContentType;
  rawContentText: string;
  targetDifficulty?: ExperienceLevel;
}

export interface GeneratedQuestionItem {
  trigger_type: TriggerType;
  trigger_value: number;
  question: string;
  options: string[];
  correct_answer_index: number;
  explanation: string;
}
