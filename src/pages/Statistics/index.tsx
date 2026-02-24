import { useMemo } from 'react';
import { Card, Row, Col, Statistic, Progress } from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { Layout } from '@/components/Layout';
import { useTodoStore } from '@/store/todoStore';
import { isCreatedToday, isCreatedThisWeek } from '@/utils/dateUtils';

export const StatisticsPage = () => {
  const { todos } = useTodoStore();

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.status === 'completed').length;
    const pending = todos.filter((t) => t.status === 'pending').length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const todayCompleted = todos.filter(
      (t) => t.status === 'completed' && isCreatedToday(t.updated_at)
    ).length;
    const weekCompleted = todos.filter(
      (t) => t.status === 'completed' && isCreatedThisWeek(t.updated_at)
    ).length;

    const highPriority = todos.filter((t) => t.priority === 'high' && t.status === 'pending').length;
    const mediumPriority = todos.filter((t) => t.priority === 'medium' && t.status === 'pending').length;
    const lowPriority = todos.filter((t) => t.priority === 'low' && t.status === 'pending').length;

    return {
      total,
      completed,
      pending,
      completionRate,
      todayCompleted,
      weekCompleted,
      highPriority,
      mediumPriority,
      lowPriority,
    };
  }, [todos]);

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">数据统计</h1>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总任务数"
              value={stats.total}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="已完成"
              value={stats.completed}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="进行中"
              value={stats.pending}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="完成率"
              value={stats.completionRate}
              suffix="%"
              prefix={<TrophyOutlined />}
              valueStyle={{ color: stats.completionRate >= 80 ? '#3f8600' : '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} lg={12}>
          <Card title="完成进度">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                  <span>总体完成率</span>
                  <span>{stats.completionRate}%</span>
                </div>
                <Progress percent={stats.completionRate} status={stats.completionRate >= 80 ? 'success' : 'active'} />
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="优先级分布（进行中）">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-red-500">高优先级</span>
                  <span>{stats.highPriority}</span>
                </div>
                <Progress percent={stats.pending > 0 ? Math.round((stats.highPriority / stats.pending) * 100) : 0} strokeColor="#ff4d4f" showInfo={false} />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-orange-500">中优先级</span>
                  <span>{stats.mediumPriority}</span>
                </div>
                <Progress percent={stats.pending > 0 ? Math.round((stats.mediumPriority / stats.pending) * 100) : 0} strokeColor="#faad14" showInfo={false} />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-green-500">低优先级</span>
                  <span>{stats.lowPriority}</span>
                </div>
                <Progress percent={stats.pending > 0 ? Math.round((stats.lowPriority / stats.pending) * 100) : 0} strokeColor="#52c41a" showInfo={false} />
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="今日完成">
            <Statistic
              value={stats.todayCompleted}
              suffix="个任务"
              valueStyle={{ color: '#1890ff', fontSize: 48 }}
            />
            <p className="text-gray-500 mt-2">今天完成的任务数量</p>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="本周完成">
            <Statistic
              value={stats.weekCompleted}
              suffix="个任务"
              valueStyle={{ color: '#52c41a', fontSize: 48 }}
            />
            <p className="text-gray-500 mt-2">本周完成的任务数量</p>
          </Card>
        </Col>
      </Row>
    </Layout>
  );
};
