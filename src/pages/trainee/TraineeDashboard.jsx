import React, { useState } from 'react';
import {
  LayoutDashboard,
  Compass,
  BookOpen,
  FolderOpen,
  ClipboardCheck,
  TrendingUp,
  Award,
  Megaphone,
  UserCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import AnnouncementsFeed from '../../components/AnnouncementsFeed';
import ProfilePanel from '../../components/ProfilePanel';
import TraineeOverview from './TraineeOverview';
import TraineeBrowseCourses from './TraineeBrowseCourses';
import TraineeMyLearning from './TraineeMyLearning';
import TraineeLearningPage from './TraineeLearningPage';
import TraineeLearningMaterials from './TraineeLearningMaterials';
import TraineeAssessments from './TraineeAssessments';
import TraineeMyProgress from './TraineeMyProgress';
import TraineeCertificates from './TraineeCertificates';

export default function TraineeDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeCourseId, setActiveCourseId] = useState(null);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'browse', label: 'Browse Courses', icon: Compass },
    { id: 'my-learning', label: 'My Learning', icon: BookOpen },
    { id: 'materials', label: 'Learning Materials', icon: FolderOpen },
    { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
    { id: 'progress', label: 'My Progress', icon: TrendingUp },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'profile', label: 'My Profile', icon: UserCircle },
  ];

  const handleOpenCourse = (courseId) => {
    setActiveCourseId(courseId);
    setActiveTab('my-learning');
  };

  const handleTabChange = (tabId) => {
    setActiveCourseId(null);
    setActiveTab(tabId);
  };

  const renderContent = () => {
    if (activeTab === 'my-learning' && activeCourseId) {
      return (
        <TraineeLearningPage
          courseId={activeCourseId}
          onBack={() => setActiveCourseId(null)}
          onGoAssessments={() => handleTabChange('assessments')}
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <TraineeOverview
            onNavigateTab={handleTabChange}
            onOpenCourse={handleOpenCourse}
          />
        );
      case 'browse':
        return <TraineeBrowseCourses onOpenCourse={handleOpenCourse} />;
      case 'my-learning':
        return (
          <TraineeMyLearning
            onOpenCourse={handleOpenCourse}
            onBrowse={() => handleTabChange('browse')}
          />
        );
      case 'materials':
        return <TraineeLearningMaterials onOpenCourse={handleOpenCourse} />;
      case 'assessments':
        return <TraineeAssessments />;
      case 'progress':
        return <TraineeMyProgress />;
      case 'certificates':
        return <TraineeCertificates />;
      case 'announcements':
        return <AnnouncementsFeed role="trainee" />;
      case 'profile':
        return <ProfilePanel />;
      default:
        return (
          <TraineeOverview
            onNavigateTab={handleTabChange}
            onOpenCourse={handleOpenCourse}
          />
        );
    }
  };

  return (
    <DashboardLayout
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={handleTabChange}
      roleLabel="Trainee"
    >
      {renderContent()}
    </DashboardLayout>
  );
}
