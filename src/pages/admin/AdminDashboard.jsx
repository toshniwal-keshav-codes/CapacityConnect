import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  UserCheck,
  ClipboardList,
  ClipboardCheck,
  BarChart3,
  Megaphone,
  Settings,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { useData } from '../../context/DataContext';
import AdminOverview from './AdminOverview';
import AdminUserManagement from './AdminUserManagement';
import AdminCourseManagement from './AdminCourseManagement';
import AdminTrainerManagement from './AdminTrainerManagement';
import AdminEnrollmentManagement from './AdminEnrollmentManagement';
import AdminAssessments from './AdminAssessments';
import AdminReportsAnalytics from './AdminReportsAnalytics';
import AdminAnnouncements from './AdminAnnouncements';
import AdminSettings from './AdminSettings';

export default function AdminDashboard() {
  const { db } = useData();
  const [activeTab, setActiveTab] = useState('dashboard');

  const pendingCount = db.users.filter((u) => u.status === 'Pending').length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users, badge: pendingCount },
    { id: 'courses', label: 'Course Management', icon: BookOpen },
    { id: 'trainers', label: 'Trainer Management', icon: UserCheck },
    { id: 'enrollments', label: 'Enrollment Management', icon: ClipboardList },
    { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminOverview onNavigateTab={setActiveTab} />;
      case 'users':
        return <AdminUserManagement />;
      case 'courses':
        return <AdminCourseManagement />;
      case 'trainers':
        return <AdminTrainerManagement />;
      case 'enrollments':
        return <AdminEnrollmentManagement />;
      case 'assessments':
        return <AdminAssessments />;
      case 'reports':
        return <AdminReportsAnalytics />;
      case 'announcements':
        return <AdminAnnouncements />;
      case 'settings':
        return <AdminSettings />;
      default:
        return <AdminOverview onNavigateTab={setActiveTab} />;
    }
  };

  return (
    <DashboardLayout
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      roleLabel="Admin"
    >
      {renderContent()}
    </DashboardLayout>
  );
}
