import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { LoginPage } from '@/pages/Login';
import { RegisterPage } from '@/pages/Register';
import { TodoListPage } from '@/pages/TodoList';
import { TodoDetailPage } from '@/pages/TodoDetail';
import { SettingsPage } from '@/pages/Settings';
import { StatisticsPage } from '@/pages/Statistics';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/services/supabase';
import 'dayjs/locale/zh-cn';

function App() {
  const { checkAuth, user } = useAuthStore();

  useEffect(() => {
    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        useAuthStore.setState({
          user: session.user,
          session: session,
        });
      } else {
        useAuthStore.setState({
          user: null,
          session: null,
        });
      }
    });

    return () => subscription.unsubscribe();
  }, [checkAuth]);

  return (
    <ConfigProvider locale={zhCN}>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={user ? <Navigate to="/todos" replace /> : <LoginPage />}
          />
          <Route
            path="/register"
            element={user ? <Navigate to="/todos" replace /> : <RegisterPage />}
          />
          <Route
            path="/todos"
            element={
              <ProtectedRoute>
                <TodoListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/todos/:id"
            element={
              <ProtectedRoute>
                <TodoDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/statistics"
            element={
              <ProtectedRoute>
                <StatisticsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/todos" replace />} />
          <Route path="*" element={<Navigate to="/todos" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
