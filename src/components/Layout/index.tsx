import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Layout as AntLayout, Menu, Avatar, Dropdown, Spin } from 'antd';
import {
  UnorderedListOutlined,
  BarChartOutlined,
  SettingOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@/store/authStore';
import type { MenuProps } from 'antd';

const { Header, Sider, Content } = AntLayout;

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isLoading } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '个人设置',
      onClick: () => navigate('/settings'),
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  const menuItems = [
    {
      key: '/todos',
      icon: <UnorderedListOutlined />,
      label: '待办列表',
      onClick: () => navigate('/todos'),
    },
    {
      key: '/statistics',
      icon: <BarChartOutlined />,
      label: '数据统计',
      onClick: () => navigate('/statistics'),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <AntLayout className="min-h-screen">
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        className="fixed left-0 h-screen z-10"
      >
        <div className="flex items-center justify-center h-16 text-white text-xl font-bold">
          {!collapsed ? 'TodoList Pro' : 'Todo'}
        </div>
        <Menu
          theme="dark"
          selectedKeys={[location.pathname]}
          mode="inline"
          items={menuItems}
        />
      </Sider>
      <AntLayout className={`transition-all duration-200 ${collapsed ? 'ml-20' : 'ml-52'}`}>
        <Header className="flex items-center justify-between px-6 bg-white shadow-sm">
          <h1 className="text-xl font-semibold text-gray-800">
            {menuItems.find((item) => item.key === location.pathname)?.label || 'TodoList Pro'}
          </h1>
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 px-3 py-2 rounded-lg transition-colors">
              <Avatar icon={<UserOutlined />} className="bg-blue-500" />
              <span className="text-gray-700">{user?.email}</span>
            </div>
          </Dropdown>
        </Header>
        <Content className="m-6 p-6 bg-white rounded-lg shadow-sm min-h-[calc(100vh-120px)]">
          {children}
        </Content>
      </AntLayout>
    </AntLayout>
  );
};
