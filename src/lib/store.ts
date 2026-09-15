'use client';

import {
  Profile,
  Track,
  SubGroup,
  Module,
  Lesson,
  CheckpointQuestion,
  UserModuleProgress,
  UserQuizAttempt,
  ExperienceLevel,
  ADMIN_EMAIL,
} from './types';
import {
  INITIAL_TRACKS,
  INITIAL_SUBGROUPS,
  INITIAL_MODULES,
  INITIAL_LESSONS,
  INITIAL_QUESTIONS,
} from './seedData';

const STORAGE_KEYS = {
  PROFILE: 'learnadaptive_profile',
  TRACKS: 'learnadaptive_tracks',
  SUBGROUPS: 'learnadaptive_subgroups',
  MODULES: 'learnadaptive_modules',
  LESSONS: 'learnadaptive_lessons',
  QUESTIONS: 'learnadaptive_questions',
  PROGRESS: 'learnadaptive_progress',
  ATTEMPTS: 'learnadaptive_attempts',
  PASSWORDS: 'learnadaptive_passwords',
  REGISTERED_USERS: 'learnadaptive_registered_users',
  ACTIVE_OTPS: 'learnadaptive_active_otps',
};

const DEFAULT_REGISTERED_USERS = [
  ADMIN_EMAIL.toLowerCase(),
  'alex.rivera@learnadaptive.dev',
  'learner@learnadaptive.dev',
];

const DEFAULT_DEMO_USER: Profile = {
  id: 'usr-demo-001',
  email: 'learner@learnadaptive.dev',
  full_name: 'Alex Rivera',
  avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  experience_level: null, // Starts null to trigger onboarding or can be set
  role: 'learner',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export class LearnStore {
  private static get<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined') return fallback;
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  }

  private static set<T>(key: string, data: T): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(key, JSON.stringify(data));
      window.dispatchEvent(new Event('learnadaptive_storage_updated'));
    } catch (e) {
      console.error('Storage error:', e);
    }
  }

  // Registration & User Existence Checking
  static getRegisteredEmails(): string[] {
    return this.get<string[]>(STORAGE_KEYS.REGISTERED_USERS, DEFAULT_REGISTERED_USERS);
  }

  static isEmailRegistered(email: string): boolean {
    const clean = email.trim().toLowerCase();
    const list = this.getRegisteredEmails();
    return list.map((e) => e.toLowerCase()).includes(clean);
  }

  static registerEmail(email: string): void {
    const clean = email.trim().toLowerCase();
    const list = this.getRegisteredEmails();
    if (!list.includes(clean)) {
      list.push(clean);
      this.set(STORAGE_KEYS.REGISTERED_USERS, list);
    }
  }

  // OTP Authentication Management
  static sendOtp(email: string): { success: boolean; message: string; otp?: string; isNewUser?: boolean } {
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      return {
        success: false,
        message: 'Please enter a valid email address.',
      };
    }

    const isNew = !this.isEmailRegistered(clean);

    // Generate 6-digit numeric OTP code
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const otps = this.get<Record<string, { code: string; timestamp: number }>>(STORAGE_KEYS.ACTIVE_OTPS, {});
    otps[clean] = {
      code: generatedOtp,
      timestamp: Date.now(),
    };
    this.set(STORAGE_KEYS.ACTIVE_OTPS, otps);

    return {
      success: true,
      message: `A 6-digit verification code has been sent to ${clean}.`,
      otp: generatedOtp,
      isNewUser: isNew,
    };
  }

  static verifyOtp(email: string, code: string, fullName?: string): { success: boolean; message: string; profile?: Profile } {
    const clean = email.trim().toLowerCase();
    const entered = code.trim();
    const otps = this.get<Record<string, { code: string; timestamp: number }>>(STORAGE_KEYS.ACTIVE_OTPS, {});
    const active = otps[clean];

    // Check if code matches (or universal demo code '123456' for ease of testing)
    const isValid = (active && active.code === entered) || entered === '123456';

    if (!isValid) {
      return {
        success: false,
        message: 'Invalid verification code. Please check your code and try again.',
      };
    }

    // Clear used OTP
    delete otps[clean];
    this.set(STORAGE_KEYS.ACTIVE_OTPS, otps);

    // Ensure email is registered
    this.registerEmail(clean);

    // Perform login with optional name
    const profile = this.loginWithEmail(clean, fullName);
    return {
      success: true,
      message: 'Authentication successful.',
      profile,
    };
  }

  // Admin & Auth Methods
  static isAdmin(userOrEmail?: Profile | null | string): boolean {
    if (!userOrEmail) {
      const current = this.getProfile();
      return current?.email?.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() || current?.role === 'admin';
    }
    if (typeof userOrEmail === 'string') {
      return userOrEmail.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
    }
    return userOrEmail.email?.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() || userOrEmail.role === 'admin';
  }

  static loginAsAdmin(): Profile {
    this.registerEmail(ADMIN_EMAIL);
    const adminProfile: Profile = {
      id: 'usr-admin-001',
      email: ADMIN_EMAIL,
      full_name: 'Admin Instructor',
      avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      experience_level: 'advanced',
      role: 'admin',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.PROFILE, adminProfile);
    return adminProfile;
  }

  static loginWithEmail(email: string, fullName?: string): Profile {
    const isUserAdmin = this.isAdmin(email);
    this.registerEmail(email);
    const existing = this.getProfile();
    const updated: Profile = {
      id: existing.email === email ? existing.id : 'usr-' + Date.now(),
      email: email.trim().toLowerCase(),
      full_name: fullName || (isUserAdmin ? 'Admin Instructor' : email.split('@')[0]),
      avatar_url: isUserAdmin 
        ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      experience_level: existing.email === email ? existing.experience_level : (isUserAdmin ? 'advanced' : null),
      role: isUserAdmin ? 'admin' : 'learner',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.PROFILE, updated);
    return updated;
  }

  static resetPassword(email: string, newPassword?: string): { success: boolean; message: string } {
    const cleanEmail = email.trim().toLowerCase();
    const passwords = this.get<Record<string, string>>(STORAGE_KEYS.PASSWORDS, {});
    passwords[cleanEmail] = newPassword || 'reset_' + Math.random().toString(36).substring(2, 8);
    this.set(STORAGE_KEYS.PASSWORDS, passwords);
    return {
      success: true,
      message: `Password reset successfully initiated for ${cleanEmail}. You can now sign in with your updated credentials.`,
    };
  }

  static logout(): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(STORAGE_KEYS.PROFILE);
      window.dispatchEvent(new Event('learnadaptive_storage_updated'));
    } catch (e) {
      console.error('Logout error:', e);
    }
  }

  static isLoggedIn(): boolean {
    if (typeof window === 'undefined') return false;
    const profile = this.get<Profile | null>(STORAGE_KEYS.PROFILE, null);
    return Boolean(profile && profile.email);
  }

  // Profile Methods
  static getProfile(): Profile {
    return this.get<Profile>(STORAGE_KEYS.PROFILE, DEFAULT_DEMO_USER);
  }

  static getActiveProfile(): Profile | null {
    return this.get<Profile | null>(STORAGE_KEYS.PROFILE, null);
  }

  static updateProfile(partial: Partial<Profile>): Profile {
    const current = this.getProfile();
    const updated: Profile = {
      ...current,
      ...partial,
      updated_at: new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.PROFILE, updated);
    return updated;
  }

  // Curriculum Retrieval
  static getTracks(): Track[] {
    return this.get<Track[]>(STORAGE_KEYS.TRACKS, INITIAL_TRACKS);
  }

  static getSubGroups(): SubGroup[] {
    return this.get<SubGroup[]>(STORAGE_KEYS.SUBGROUPS, INITIAL_SUBGROUPS);
  }

  static getModules(): Module[] {
    return this.get<Module[]>(STORAGE_KEYS.MODULES, INITIAL_MODULES);
  }

  static getLessons(): Lesson[] {
    return this.get<Lesson[]>(STORAGE_KEYS.LESSONS, INITIAL_LESSONS);
  }

  static getQuestions(): CheckpointQuestion[] {
    return this.get<CheckpointQuestion[]>(STORAGE_KEYS.QUESTIONS, INITIAL_QUESTIONS);
  }

  // Progress & Telemetry Methods
  static getAllProgress(): UserModuleProgress[] {
    return this.get<UserModuleProgress[]>(STORAGE_KEYS.PROGRESS, []);
  }

  static getModuleProgress(moduleId: string): UserModuleProgress | null {
    const all = this.getAllProgress();
    const profile = this.getProfile();
    return all.find((p) => p.module_id === moduleId && p.user_id === profile.id) || null;
  }

  static recordQuizAttempt(params: {
    questionId: string;
    selectedOption: number;
    isCorrect: boolean;
  }): UserQuizAttempt {
    const profile = this.getProfile();
    const attempts = this.get<UserQuizAttempt[]>(STORAGE_KEYS.ATTEMPTS, []);
    
    // Count prior attempts for this question
    const priorAttempts = attempts.filter(
      (a) => a.user_id === profile.id && a.question_id === params.questionId
    );

    const newAttempt: UserQuizAttempt = {
      id: 'att-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      user_id: profile.id,
      question_id: params.questionId,
      selected_option: params.selectedOption,
      is_correct: params.isCorrect,
      attempt_number: priorAttempts.length + 1,
      created_at: new Date().toISOString(),
    };

    attempts.push(newAttempt);
    this.set(STORAGE_KEYS.ATTEMPTS, attempts);
    return newAttempt;
  }

  static updateModuleScore(moduleId: string, scorePercentage: number): UserModuleProgress {
    const profile = this.getProfile();
    const all = this.getAllProgress();
    const existingIndex = all.findIndex((p) => p.module_id === moduleId && p.user_id === profile.id);
    
    const isPassing = scorePercentage >= 80;
    const updatedStatus = isPassing ? 'completed' : 'needs_review';

    let record: UserModuleProgress;
    if (existingIndex >= 0) {
      record = {
        ...all[existingIndex],
        score: Math.max(all[existingIndex].score, scorePercentage),
        status: isPassing ? 'completed' : all[existingIndex].status === 'completed' ? 'completed' : 'needs_review',
        completed_at: isPassing ? new Date().toISOString() : all[existingIndex].completed_at,
        updated_at: new Date().toISOString(),
      };
      all[existingIndex] = record;
    } else {
      record = {
        id: 'prog-' + Date.now(),
        user_id: profile.id,
        module_id: moduleId,
        score: scorePercentage,
        status: updatedStatus,
        completed_at: isPassing ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      };
      all.push(record);
    }

    this.set(STORAGE_KEYS.PROGRESS, all);
    return record;
  }

  // Hierarchy with Lock Computations
  static getCurriculumForUser() {
    const profile = this.getProfile();
    const userLevel = profile.experience_level;
    const tracks = this.getTracks();
    const subGroups = this.getSubGroups();
    const modules = this.getModules();
    const lessons = this.getLessons();
    const questions = this.getQuestions();
    const progressList = this.getAllProgress().filter((p) => p.user_id === profile.id);

    const progressMap = new Map<string, UserModuleProgress>();
    progressList.forEach((p) => progressMap.set(p.module_id, p));

    return tracks.map((track) => {
      const trackSubgroups = subGroups
        .filter((sg) => sg.track_id === track.id)
        .sort((a, b) => a.order_index - b.order_index)
        .map((sg) => {
          const sgModules = modules
            .filter((m) => m.sub_group_id === sg.id)
            .sort((a, b) => a.order_index - b.order_index)
            .map((mod) => {
              const modProgress = progressMap.get(mod.id) || null;
              
              // Gating Logic: Locked if prerequisite exists and is NOT completed (score < 80%)
              let isLocked = false;
              if (mod.prerequisite_module_id) {
                const prereqProgress = progressMap.get(mod.prerequisite_module_id);
                if (!prereqProgress || prereqProgress.status !== 'completed' || prereqProgress.score < 80) {
                  isLocked = true;
                }
              }

              const modLessons = lessons
                .filter((l) => l.module_id === mod.id)
                .sort((a, b) => a.order_index - b.order_index)
                .map((les) => {
                  const lesQuestions = questions
                    .filter((q) => q.lesson_id === les.id)
                    .sort((a, b) => a.trigger_value - b.trigger_value);
                  return {
                    ...les,
                    checkpoint_questions: lesQuestions,
                  };
                });

              return {
                ...mod,
                progress: modProgress,
                is_locked: isLocked,
                lessons: modLessons,
              };
            });

          return {
            ...sg,
            modules: sgModules,
          };
        });

      return {
        ...track,
        sub_groups: trackSubgroups,
      };
    });
  }

  // Admin Ingestion Methods
  static addModuleWithLesson(params: {
    subGroupId: string;
    moduleTitle: string;
    moduleDescription: string;
    difficulty: ExperienceLevel;
    lessonTitle: string;
    contentType: 'video' | 'pdf' | 'slides';
    sourceUrl: string;
    extractedText: string;
    questions: Omit<CheckpointQuestion, 'id' | 'lesson_id' | 'created_at'>[];
  }) {
    const modules = this.getModules();
    const lessons = this.getLessons();
    const questions = this.getQuestions();

    const newModId = 'mod-' + Date.now();
    const newLessonId = 'les-' + Date.now();

    const newModule: Module = {
      id: newModId,
      sub_group_id: params.subGroupId,
      title: params.moduleTitle,
      slug: params.moduleTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: params.moduleDescription,
      difficulty: params.difficulty,
      prerequisite_module_id: null,
      order_index: modules.length,
      created_at: new Date().toISOString(),
    };

    const newLesson: Lesson = {
      id: newLessonId,
      module_id: newModId,
      title: params.lessonTitle,
      content_type: params.contentType,
      source_url: params.sourceUrl,
      extracted_text: params.extractedText,
      order_index: 0,
      created_at: new Date().toISOString(),
    };

    const newQuestions: CheckpointQuestion[] = params.questions.map((q, idx) => ({
      id: 'q-' + Date.now() + '-' + idx,
      lesson_id: newLessonId,
      trigger_type: q.trigger_type,
      trigger_value: q.trigger_value,
      question: q.question,
      options: q.options,
      correct_answer_index: q.correct_answer_index,
      explanation: q.explanation,
      created_at: new Date().toISOString(),
    }));

    modules.push(newModule);
    lessons.push(newLesson);
    questions.push(...newQuestions);

    this.set(STORAGE_KEYS.MODULES, modules);
    this.set(STORAGE_KEYS.LESSONS, lessons);
    this.set(STORAGE_KEYS.QUESTIONS, questions);

    return { module: newModule, lesson: newLesson, questions: newQuestions };
  }

  static resetToDefault(): void {
    if (typeof window === 'undefined') return;
    localStorage.clear();
    window.dispatchEvent(new Event('learnadaptive_storage_updated'));
  }
}
