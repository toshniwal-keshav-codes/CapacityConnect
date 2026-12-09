import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  INITIAL_USERS,
  INITIAL_COURSES,
  INITIAL_ASSESSMENTS,
  INITIAL_ENROLLMENTS,
  INITIAL_SUBMISSIONS,
  INITIAL_CERTIFICATES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ACTIVITIES,
  INITIAL_SETTINGS,
} from '../data/seedData';

const STORAGE_KEY = 'capacity_connect_db_v1';
const AUTH_KEY = 'capacity_connect_auth_v1';

const DataContext = createContext(null);

function getInitialDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.courses)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to parse localStorage DB:', err);
  }
  return {
    users: INITIAL_USERS,
    courses: INITIAL_COURSES,
    assessments: INITIAL_ASSESSMENTS,
    enrollments: INITIAL_ENROLLMENTS,
    submissions: INITIAL_SUBMISSIONS,
    certificates: INITIAL_CERTIFICATES,
    announcements: INITIAL_ANNOUNCEMENTS,
    activities: INITIAL_ACTIVITIES,
    settings: INITIAL_SETTINGS,
  };
}

function getInitialAuth() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to parse auth state:', err);
  }
  return null;
}

function formatNow() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function getCourseTotalLessons(course) {
  if (!course || !Array.isArray(course.modules)) return 0;
  return course.modules.reduce((acc, m) => acc + (m.lessons ? m.lessons.length : 0), 0);
}

export function DataProvider({ children }) {
  const [db, setDb] = useState(getInitialDb);
  const [currentUserId, setCurrentUserId] = useState(getInitialAuth);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (err) {
      console.error('Failed to save DB to localStorage:', err);
    }
  }, [db]);

  useEffect(() => {
    try {
      if (currentUserId) {
        localStorage.setItem(AUTH_KEY, JSON.stringify(currentUserId));
      } else {
        localStorage.removeItem(AUTH_KEY);
      }
    } catch (err) {
      console.error('Failed to save auth state:', err);
    }
  }, [currentUserId]);

  const currentUser = db.users.find((u) => u.id === currentUserId) || null;

  const appendActivity = useCallback((prevDb, type, message, actorName) => {
    const item = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      message,
      actorName,
      timestamp: formatNow(),
    };
    return [item, ...(prevDb.activities || [])].slice(0, 30);
  }, []);

  // Helper to check and issue certificate if eligible
  const checkAndIssueCertificate = (prevDb, traineeId, courseId, enrollmentsList, submissionsList) => {
    const existing = prevDb.certificates.find(
      (c) => c.traineeId === traineeId && c.courseId === courseId
    );
    if (existing) return prevDb.certificates;

    const enrollment = enrollmentsList.find(
      (e) => e.traineeId === traineeId && e.courseId === courseId
    );
    if (!enrollment || enrollment.progress < 100) return prevDb.certificates;

    const publishedAssessments = prevDb.assessments.filter(
      (a) => a.courseId === courseId && a.status === 'Published'
    );

    let scorePercent = 100;
    if (publishedAssessments.length > 0) {
      const passedSubmission = submissionsList.find(
        (s) =>
          s.traineeId === traineeId &&
          s.courseId === courseId &&
          s.passed &&
          publishedAssessments.some((a) => a.id === s.assessmentId)
      );
      if (!passedSubmission) return prevDb.certificates;
      scorePercent = Math.round((passedSubmission.score / passedSubmission.totalMarks) * 100);
    }

    const prefix = prevDb.settings?.certificatePrefix || 'CERT-CC-2026';
    const nextNum = 1001 + prevDb.certificates.length;
    const newCert = {
      id: `${prefix}-${nextNum}`,
      traineeId,
      courseId,
      issuedAt: todayIso(),
      scorePercent,
    };
    return [...prevDb.certificates, newCert];
  };

  // Auth actions
  const login = (email, password, role) => {
    const found = db.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.role === role
    );
    if (!found) {
      return { ok: false, error: `No ${role} account found with that email address.` };
    }
    if (found.password !== password) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    if (found.status === 'Pending') {
      return {
        ok: false,
        error: 'Your registration is pending Admin approval. Please check back once approved.',
      };
    }
    if (found.status === 'Rejected') {
      return {
        ok: false,
        error: 'Your registration request was declined by the portal administrator.',
      };
    }
    setCurrentUserId(found.id);
    return { ok: true, user: found };
  };

  const demoLogin = (role) => {
    const found = db.users.find((u) => u.role === role && u.status === 'Active');
    if (!found) return { ok: false, error: `No active demo ${role} available.` };
    setCurrentUserId(found.id);
    return { ok: true, user: found };
  };

  const logout = () => {
    setCurrentUserId(null);
  };

  const registerUser = (payload) => {
    const exists = db.users.some(
      (u) => u.email.toLowerCase() === payload.email.trim().toLowerCase()
    );
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const status = db.settings?.autoApproveRegistrations ? 'Active' : 'Pending';
    const newUser = {
      id: `usr-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      employeeId: payload.employeeId.trim().toUpperCase(),
      department: payload.department,
      designation: payload.designation.trim(),
      role: payload.role,
      status,
      expertise: payload.role === 'trainer' ? payload.expertise || payload.department : undefined,
      bio: '',
      joinedAt: todayIso(),
    };
    setDb((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      activities: appendActivity(
        prev,
        'registration',
        `${newUser.name} registered as ${newUser.role} (${status === 'Pending' ? 'Pending Admin Approval' : 'Auto-approved'})`,
        newUser.name
      ),
    }));
    return { ok: true, user: newUser, status };
  };

  // User Management (Admin & Profile)
  const approveUser = (userId) => {
    setDb((prev) => {
      const target = prev.users.find((u) => u.id === userId);
      if (!target) return prev;
      return {
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, status: 'Active' } : u)),
        activities: appendActivity(
          prev,
          'approval',
          `Approved ${target.role} account for ${target.name} (${target.employeeId})`,
          currentUser?.name || 'Admin'
        ),
      };
    });
  };

  const rejectUser = (userId) => {
    setDb((prev) => {
      const target = prev.users.find((u) => u.id === userId);
      if (!target) return prev;
      return {
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, status: 'Rejected' } : u)),
        activities: appendActivity(
          prev,
          'approval',
          `Rejected registration for ${target.name}`,
          currentUser?.name || 'Admin'
        ),
      };
    });
  };

  const updateUser = (userId, updates) => {
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, ...updates } : u)),
    }));
  };

  const deleteUser = (userId) => {
    setDb((prev) => {
      const target = prev.users.find((u) => u.id === userId);
      return {
        ...prev,
        users: prev.users.filter((u) => u.id !== userId),
        enrollments: prev.enrollments.filter((e) => e.traineeId !== userId),
        submissions: prev.submissions.filter((s) => s.traineeId !== userId),
        certificates: prev.certificates.filter((c) => c.traineeId !== userId),
        activities: target
          ? appendActivity(prev, 'user', `Removed user ${target.name}`, currentUser?.name || 'Admin')
          : prev.activities,
      };
    });
  };

  const addUserByAdmin = (userData) => {
    const exists = db.users.some(
      (u) => u.email.toLowerCase() === userData.email.trim().toLowerCase()
    );
    if (exists) return { ok: false, error: 'Email already exists.' };
    const newUser = {
      id: `usr-${Date.now()}`,
      password: 'password123',
      status: 'Active',
      joinedAt: todayIso(),
      bio: '',
      ...userData,
      email: userData.email.trim().toLowerCase(),
    };
    setDb((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      activities: appendActivity(
        prev,
        'user',
        `Added new ${newUser.role}: ${newUser.name}`,
        currentUser?.name || 'Admin'
      ),
    }));
    return { ok: true, user: newUser };
  };

  // Course Management
  const createCourse = (courseData) => {
    const defaultModules =
      courseData.modules && courseData.modules.length > 0
        ? courseData.modules
        : [
            {
              id: `mod-${Date.now()}-1`,
              title: 'Module 1: Core Foundations',
              lessons: [
                {
                  id: `les-${Date.now()}-1`,
                  title: `${courseData.title} - Overview`,
                  type: 'video',
                  duration: '20 mins',
                  url: '#overview-session',
                  content:
                    courseData.description ||
                    'Introductory module covering foundational concepts and operational guidelines.',
                },
              ],
            },
          ];

    const newCourse = {
      id: `crs-${Date.now()}`,
      createdAt: todayIso(),
      thumbnail: courseData.thumbnail || 'weather',
      learningObjectives: courseData.learningObjectives || [],
      prerequisites: courseData.prerequisites || 'None',
      ...courseData,
      modules: defaultModules,
    };

    setDb((prev) => ({
      ...prev,
      courses: [newCourse, ...prev.courses],
      activities: appendActivity(
        prev,
        'course',
        `Created course "${newCourse.title}" (${newCourse.status})`,
        currentUser?.name || 'Trainer'
      ),
    }));
    return newCourse;
  };

  const updateCourse = (courseId, updates) => {
    setDb((prev) => {
      const updatedCourses = prev.courses.map((c) =>
        c.id === courseId ? { ...c, ...updates } : c
      );
      const updatedCourse = updatedCourses.find((c) => c.id === courseId);
      const total = getCourseTotalLessons(updatedCourse);
      const updatedEnrollments = prev.enrollments.map((e) => {
        if (e.courseId !== courseId) return e;
        const validCompleted = e.completedLessonIds.filter((lid) =>
          updatedCourse.modules.some((m) => m.lessons.some((l) => l.id === lid))
        );
        const progress = total > 0 ? Math.round((validCompleted.length / total) * 100) : 0;
        return {
          ...e,
          completedLessonIds: validCompleted,
          progress,
          status: progress === 100 ? 'Completed' : 'In Progress',
        };
      });
      return {
        ...prev,
        courses: updatedCourses,
        enrollments: updatedEnrollments,
      };
    });
  };

  const deleteCourse = (courseId) => {
    setDb((prev) => {
      const target = prev.courses.find((c) => c.id === courseId);
      return {
        ...prev,
        courses: prev.courses.filter((c) => c.id !== courseId),
        enrollments: prev.enrollments.filter((e) => e.courseId !== courseId),
        assessments: prev.assessments.filter((a) => a.courseId !== courseId),
        submissions: prev.submissions.filter((s) => s.courseId !== courseId),
        certificates: prev.certificates.filter((c) => c.courseId !== courseId),
        activities: target
          ? appendActivity(
              prev,
              'course',
              `Deleted course "${target.title}"`,
              currentUser?.name || 'Admin'
            )
          : prev.activities,
      };
    });
  };

  const toggleCourseStatus = (courseId) => {
    setDb((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId
          ? { ...c, status: c.status === 'Published' ? 'Unpublished' : 'Published' }
          : c
      ),
    }));
  };

  // Learning Materials (add/delete inside a course module)
  const addMaterialToCourse = (courseId, moduleId, newModuleTitle, lessonData) => {
    setDb((prev) => {
      const newLesson = {
        id: `les-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title: lessonData.title,
        type: lessonData.type,
        duration: lessonData.duration || '20 mins',
        url: lessonData.url || '#',
        content: lessonData.content || '',
      };

      const updatedCourses = prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        let nextModules = [...(c.modules || [])];
        if (moduleId === '__new__' && newModuleTitle?.trim()) {
          nextModules.push({
            id: `mod-${Date.now()}`,
            title: newModuleTitle.trim(),
            lessons: [newLesson],
          });
        } else {
          const targetIdx = nextModules.findIndex((m) => m.id === moduleId);
          if (targetIdx >= 0) {
            nextModules[targetIdx] = {
              ...nextModules[targetIdx],
              lessons: [...nextModules[targetIdx].lessons, newLesson],
            };
          } else if (nextModules.length > 0) {
            nextModules[0] = {
              ...nextModules[0],
              lessons: [...nextModules[0].lessons, newLesson],
            };
          } else {
            nextModules.push({
              id: `mod-${Date.now()}`,
              title: newModuleTitle?.trim() || 'Module 1: Learning Materials',
              lessons: [newLesson],
            });
          }
        }
        return { ...c, modules: nextModules };
      });

      const targetCourse = updatedCourses.find((c) => c.id === courseId);
      const total = getCourseTotalLessons(targetCourse);
      const updatedEnrollments = prev.enrollments.map((e) => {
        if (e.courseId !== courseId) return e;
        const progress = total > 0 ? Math.round((e.completedLessonIds.length / total) * 100) : 0;
        return {
          ...e,
          progress,
          status: progress === 100 ? 'Completed' : 'In Progress',
        };
      });

      return {
        ...prev,
        courses: updatedCourses,
        enrollments: updatedEnrollments,
        activities: appendActivity(
          prev,
          'material',
          `Added ${lessonData.type.toUpperCase()} material "${lessonData.title}" to ${targetCourse?.title}`,
          currentUser?.name || 'Trainer'
        ),
      };
    });
  };

  const deleteMaterialFromCourse = (courseId, moduleId, lessonId) => {
    setDb((prev) => {
      const updatedCourses = prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          modules: c.modules.map((m) =>
            m.id === moduleId
              ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) }
              : m
          ),
        };
      });
      const targetCourse = updatedCourses.find((c) => c.id === courseId);
      const total = getCourseTotalLessons(targetCourse);
      const updatedEnrollments = prev.enrollments.map((e) => {
        if (e.courseId !== courseId) return e;
        const nextIds = e.completedLessonIds.filter((id) => id !== lessonId);
        const progress = total > 0 ? Math.round((nextIds.length / total) * 100) : 0;
        return {
          ...e,
          completedLessonIds: nextIds,
          progress,
          status: progress === 100 ? 'Completed' : 'In Progress',
        };
      });
      return {
        ...prev,
        courses: updatedCourses,
        enrollments: updatedEnrollments,
      };
    });
  };

  // Enrollment & Lesson Tracking
  const enrollCourse = (traineeId, courseId) => {
    const duplicate = db.enrollments.some(
      (e) => e.traineeId === traineeId && e.courseId === courseId
    );
    if (duplicate) {
      return { ok: false, error: 'You are already enrolled in this course.' };
    }
    const course = db.courses.find((c) => c.id === courseId);
    const trainee = db.users.find((u) => u.id === traineeId);
    const newEnrollment = {
      id: `enr-${Date.now()}`,
      traineeId,
      courseId,
      enrolledAt: todayIso(),
      completedLessonIds: [],
      progress: 0,
      status: 'In Progress',
      lastAccessedAt: todayIso(),
      completedAt: null,
    };
    setDb((prev) => ({
      ...prev,
      enrollments: [newEnrollment, ...prev.enrollments],
      activities: appendActivity(
        prev,
        'enrollment',
        `${trainee?.name || 'Trainee'} enrolled in "${course?.title}"`,
        trainee?.name || 'Trainee'
      ),
    }));
    return { ok: true, enrollment: newEnrollment };
  };

  const toggleLessonComplete = (traineeId, courseId, lessonId, forceComplete = null) => {
    setDb((prev) => {
      const course = prev.courses.find((c) => c.id === courseId);
      const total = getCourseTotalLessons(course);
      let becameCompleted = false;

      const updatedEnrollments = prev.enrollments.map((e) => {
        if (e.traineeId !== traineeId || e.courseId !== courseId) return e;
        const alreadyDone = e.completedLessonIds.includes(lessonId);
        const shouldComplete = forceComplete !== null ? forceComplete : !alreadyDone;
        let nextIds = e.completedLessonIds;
        if (shouldComplete && !alreadyDone) {
          nextIds = [...e.completedLessonIds, lessonId];
        } else if (!shouldComplete && alreadyDone) {
          nextIds = e.completedLessonIds.filter((id) => id !== lessonId);
        }
        const progress = total > 0 ? Math.min(100, Math.round((nextIds.length / total) * 100)) : 0;
        const status = progress === 100 ? 'Completed' : 'In Progress';
        if (progress === 100 && e.progress < 100) becameCompleted = true;
        return {
          ...e,
          completedLessonIds: nextIds,
          progress,
          status,
          lastAccessedAt: todayIso(),
          completedAt: progress === 100 ? e.completedAt || todayIso() : null,
        };
      });

      const nextCerts = checkAndIssueCertificate(
        prev,
        traineeId,
        courseId,
        updatedEnrollments,
        prev.submissions
      );

      let nextActivities = prev.activities;
      if (becameCompleted) {
        const trainee = prev.users.find((u) => u.id === traineeId);
        nextActivities = appendActivity(
          prev,
          'completion',
          `${trainee?.name || 'Trainee'} completed all lessons in "${course?.title}"`,
          trainee?.name || 'Trainee'
        );
      }
      if (nextCerts.length > prev.certificates.length) {
        const trainee = prev.users.find((u) => u.id === traineeId);
        nextActivities = [
          {
            id: `act-${Date.now()}-cert`,
            type: 'certificate',
            message: `${trainee?.name || 'Trainee'} earned a certificate for "${course?.title}"`,
            actorName: trainee?.name || 'Trainee',
            timestamp: formatNow(),
          },
          ...nextActivities,
        ].slice(0, 30);
      }

      return {
        ...prev,
        enrollments: updatedEnrollments,
        certificates: nextCerts,
        activities: nextActivities,
      };
    });
  };

  const recordCourseAccess = (traineeId, courseId) => {
    setDb((prev) => ({
      ...prev,
      enrollments: prev.enrollments.map((e) =>
        e.traineeId === traineeId && e.courseId === courseId
          ? { ...e, lastAccessedAt: todayIso() }
          : e
      ),
    }));
  };

  // Assessment Management
  const createAssessment = (assessmentData) => {
    const newAsm = {
      id: `asm-${Date.now()}`,
      ...assessmentData,
    };
    setDb((prev) => ({
      ...prev,
      assessments: [newAsm, ...prev.assessments],
      activities: appendActivity(
        prev,
        'assessment',
        `Created assessment "${newAsm.title}" (${newAsm.status})`,
        currentUser?.name || 'Trainer'
      ),
    }));
    return newAsm;
  };

  const updateAssessment = (assessmentId, updates) => {
    setDb((prev) => ({
      ...prev,
      assessments: prev.assessments.map((a) =>
        a.id === assessmentId ? { ...a, ...updates } : a
      ),
    }));
  };

  const deleteAssessment = (assessmentId) => {
    setDb((prev) => ({
      ...prev,
      assessments: prev.assessments.filter((a) => a.id !== assessmentId),
      submissions: prev.submissions.filter((s) => s.assessmentId !== assessmentId),
    }));
  };

  const submitAssessment = (assessmentId, traineeId, answers, timeTakenMinutes = 5) => {
    const assessment = db.assessments.find((a) => a.id === assessmentId);
    if (!assessment) return null;

    let score = 0;
    assessment.questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) {
        score += Number(q.marks) || 10;
      }
    });
    const totalMarks =
      assessment.questions.reduce((acc, q) => acc + (Number(q.marks) || 10), 0) ||
      assessment.totalMarks;
    const passed = score >= assessment.passingMarks;

    const submission = {
      id: `sub-${Date.now()}`,
      assessmentId,
      traineeId,
      courseId: assessment.courseId,
      answers,
      score,
      totalMarks,
      passed,
      submittedAt: new Date().toISOString(),
      timeTakenMinutes,
    };

    setDb((prev) => {
      // Keep latest submission per trainee/assessment or append history (append so history/retakes work, latest shows on lookup)
      const nextSubmissions = [submission, ...prev.submissions];
      const nextCerts = checkAndIssueCertificate(
        prev,
        traineeId,
        assessment.courseId,
        prev.enrollments,
        nextSubmissions
      );
      const trainee = prev.users.find((u) => u.id === traineeId);
      const course = prev.courses.find((c) => c.id === assessment.courseId);
      let nextActivities = appendActivity(
        prev,
        'assessment',
        `${trainee?.name || 'Trainee'} scored ${score}/${totalMarks} (${passed ? 'Pass' : 'Fail'}) in "${assessment.title}"`,
        trainee?.name || 'Trainee'
      );
      if (nextCerts.length > prev.certificates.length) {
        nextActivities = [
          {
            id: `act-${Date.now()}-cert`,
            type: 'certificate',
            message: `${trainee?.name || 'Trainee'} earned a certificate for "${course?.title}"`,
            actorName: trainee?.name || 'Trainee',
            timestamp: formatNow(),
          },
          ...nextActivities,
        ].slice(0, 30);
      }

      return {
        ...prev,
        submissions: nextSubmissions,
        certificates: nextCerts,
        activities: nextActivities,
      };
    });

    return submission;
  };

  // Announcements
  const createAnnouncement = (data) => {
    const ann = {
      id: `ann-${Date.now()}`,
      createdAt: todayIso(),
      authorId: currentUser?.id || 'usr-admin-1',
      authorName: currentUser?.name || 'Administrator',
      ...data,
    };
    setDb((prev) => ({
      ...prev,
      announcements: [ann, ...prev.announcements],
      activities: appendActivity(
        prev,
        'announcement',
        `${ann.authorName} ${ann.status === 'Published' ? 'published' : 'drafted'} announcement "${ann.title}"`,
        ann.authorName
      ),
    }));
    return ann;
  };

  const updateAnnouncement = (id, updates) => {
    setDb((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    }));
  };

  const deleteAnnouncement = (id) => {
    setDb((prev) => ({
      ...prev,
      announcements: prev.announcements.filter((a) => a.id !== id),
    }));
  };

  // Settings & Reset
  const updateSettings = (updates) => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  };

  const resetDemoData = () => {
    const fresh = {
      users: INITIAL_USERS,
      courses: INITIAL_COURSES,
      assessments: INITIAL_ASSESSMENTS,
      enrollments: INITIAL_ENROLLMENTS,
      submissions: INITIAL_SUBMISSIONS,
      certificates: INITIAL_CERTIFICATES,
      announcements: INITIAL_ANNOUNCEMENTS,
      activities: INITIAL_ACTIVITIES,
      settings: INITIAL_SETTINGS,
    };
    setDb(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  };

  const value = {
    db,
    currentUser,
    login,
    demoLogin,
    logout,
    registerUser,
    approveUser,
    rejectUser,
    updateUser,
    deleteUser,
    addUserByAdmin,
    createCourse,
    updateCourse,
    deleteCourse,
    toggleCourseStatus,
    addMaterialToCourse,
    deleteMaterialFromCourse,
    enrollCourse,
    toggleLessonComplete,
    recordCourseAccess,
    createAssessment,
    updateAssessment,
    deleteAssessment,
    submitAssessment,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    updateSettings,
    resetDemoData,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
