import { useState } from 'react';
import { Card, Form, Input, Button, message, Divider, Typography } from 'antd';
import { Layout } from '@/components/Layout';
import { useAuthStore } from '@/store/authStore';
import { requestNotificationPermission, checkNotificationPermission } from '@/utils/notification';

const { Title, Paragraph } = Typography;

export const SettingsPage = () => {
  const { user, updatePassword, isLoading } = useAuthStore();
  const [passwordForm] = Form.useForm();
  const [notificationStatus, setNotificationStatus] = useState(
    checkNotificationPermission()
  );

  const handleUpdatePassword = async (values: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error('两次输入的新密码不一致');
      return;
    }

    try {
      await updatePassword(values.newPassword);
      message.success('密码修改成功');
      passwordForm.resetFields();
    } catch (error: unknown) {
      message.error((error as Error).message || '密码修改失败');
    }
  };

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      setNotificationStatus('granted');
      message.success('通知权限已开启');
    } else {
      setNotificationStatus('denied');
      message.error('通知权限被拒绝');
    }
  };

  return (
    <Layout>
      <Title level={2}>个人设置</Title>

      <Card className="mb-4" title="账号信息">
        <div className="space-y-2">
          <div>
            <span className="font-medium">邮箱：</span>
            <span>{user?.email}</span>
          </div>
          <div>
            <span className="font-medium">用户ID：</span>
            <span className="text-gray-500 font-mono text-sm">{user?.id}</span>
          </div>
        </div>
      </Card>

      <Card className="mb-4" title="修改密码">
        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handleUpdatePassword}
          style={{ maxWidth: 400 }}
        >
          <Form.Item
            name="newPassword"
            label="新密码"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 6, message: '密码至少6位' },
            ]}
          >
            <Input.Password placeholder="输入新密码" />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="确认新密码"
            rules={[
              { required: true, message: '请确认新密码' },
              { min: 6, message: '密码至少6位' },
            ]}
          >
            <Input.Password placeholder="再次输入新密码" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={isLoading}>
              修改密码
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card className="mb-4" title="浏览器通知">
        <Paragraph>
          开启浏览器通知后，当有待办事项即将到期时，您会收到桌面通知提醒。
        </Paragraph>
        {notificationStatus === 'granted' ? (
          <div className="text-green-500">✓ 通知权限已开启</div>
        ) : notificationStatus === 'denied' ? (
          <div className="text-red-500">
            ✗ 通知权限已被拒绝，请在浏览器设置中手动开启
          </div>
        ) : (
          <Button type="primary" onClick={handleEnableNotifications}>
            开启通知权限
          </Button>
        )}
      </Card>

      <Card title="关于">
        <div className="space-y-2 text-gray-600">
          <p>
            <strong>TodoList Pro</strong> v1.0.0
          </p>
          <p>一款功能完整的云端待办清单应用</p>
          <Divider />
          <p className="text-sm">
            技术栈：React + TypeScript + Supabase + Ant Design + Tailwind CSS
          </p>
        </div>
      </Card>
    </Layout>
  );
};
