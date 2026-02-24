import { Space, Select, Input, Button, Tooltip } from 'antd';
import { SearchOutlined, ReloadOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTodoStore } from '@/store/todoStore';
import { getPriorityLabel, getStatusLabel } from '@/utils/dateUtils';

export const FilterBar = () => {
  const {
    filters,
    setFilters,
    sort,
    setSort,
    fetchTodos,
    selectedIds,
    batchDelete,
    clearSelection,
  } = useTodoStore();

  const statusOptions = [
    { label: '全部', value: 'all' },
    { label: getStatusLabel('pending'), value: 'pending' },
    { label: getStatusLabel('completed'), value: 'completed' },
  ];

  const priorityOptions = [
    { label: '全部优先级', value: undefined },
    { label: getPriorityLabel('low'), value: 'low' },
    { label: getPriorityLabel('medium'), value: 'medium' },
    { label: getPriorityLabel('high'), value: 'high' },
  ];

  const sortOptions = [
    { label: '创建时间 (新到旧)', value: 'created_at_desc' },
    { label: '创建时间 (旧到新)', value: 'created_at_asc' },
    { label: '截止日期 (近到远)', value: 'due_date_asc' },
    { label: '截止日期 (远到近)', value: 'due_date_desc' },
    { label: '优先级 (高到低)', value: 'priority_desc' },
    { label: '优先级 (低到高)', value: 'priority_asc' },
  ];

  const handleSortChange = (value: string) => {
    const [field, order] = value.split('_');
    setSort({
      field: field as 'created_at' | 'due_date' | 'priority' | 'title',
      order: order as 'asc' | 'desc',
    });
    fetchTodos();
  };

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) return;
    await batchDelete();
    clearSelection();
  };

  return (
    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
      <Space wrap className="w-full">
        <Input
          placeholder="搜索待办..."
          prefix={<SearchOutlined />}
          style={{ width: 200 }}
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          allowClear
        />

        <Select
          style={{ width: 150 }}
          value={filters.status || 'all'}
          onChange={(value) => {
            setFilters({ status: value as 'all' | 'pending' | 'completed' });
            fetchTodos();
          }}
          options={statusOptions}
        />

        <Select
          style={{ width: 150 }}
          placeholder="优先级"
          value={filters.priority}
          onChange={(value) => {
            setFilters({ priority: value });
            fetchTodos();
          }}
          options={priorityOptions}
        />

        <Select
          style={{ width: 180 }}
          placeholder="排序"
          value={`${sort.field}_${sort.order}`}
          onChange={handleSortChange}
          options={sortOptions}
        />

        <Tooltip title="刷新列表">
          <Button icon={<ReloadOutlined />} onClick={() => fetchTodos()} />
        </Tooltip>

        {selectedIds.length > 0 && (
          <Tooltip title={`删除选中的 ${selectedIds.length} 个待办`}>
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={handleBatchDelete}
            >
              批量删除 ({selectedIds.length})
            </Button>
          </Tooltip>
        )}
      </Space>
    </div>
  );
};
