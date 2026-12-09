import React, { useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  FolderOpen,
  ClipboardCheck,
  Users,
  BarChart3,
  Megaphone,
  UserCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import AnnouncementsFeed from '../../components/AnnouncementsFeed';
import ProfilePanel from '../../components/ProfilePanel';
import TrainerOverview from './TrainerOverview';
import TrainerMyCourses from './TrainerMyCourses';
import TrainerCreateCourse from './TrainerCreateCourse';
import TrainerLearningMaterials from './TrainerLearningMaterials';
import TrainerAssessments from './TrainerAssessments';
import TrainerTraineeManagement from './TrainerTraineeManagement';
import TrainerPerformanceReports from './TrainerPerformanceReports';

export default function TrainerDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'courses', label: 'My Courses', icon: BookOpen },
    { id: 'create-course', label: 'Create Course', icon: PlusCircle },
    { id: 'materials', label: 'Learning Materials', icon: FolderOpen },
    { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
    { id: 'trainees', label: 'Trainee Management', icon: Users },
    { id: 'reports', label: 'Performance Reports', icon: BarChart3 },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'profile', label: 'Profile', icon: UserCircle },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <TrainerOverview onNavigateTab={setActiveTab} />;
      case 'courses':
        return <TrainerMyCourses onNavigateTab={setActiveTab} />;
      case 'create-course':
        return <TrainerCreateCourse onCreated={() => setActiveTab('courses')} />;
      case 'materials':
        return <TrainerLearningMaterials />;
      case 'assessments':
        return <TrainerAssessments />;
      case 'trainees':
        return <TrainerTraineeManagement />;
      case 'reports':
        return <TrainerPerformanceReports />;
      case 'announcements':
        return <AnnouncementsFeed role="trainer" />;
      case 'profile':
        return <ProfilePanel />;
      default:
        return <TrainerOverview onNavigateTab={setActiveTab} />;
    }
  };

  return (
    <DashboardLayout
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      roleLabel="Trainer"
    >
      {renderContent()}
    </DashboardLayout>
  );
}
