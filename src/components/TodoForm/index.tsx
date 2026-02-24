import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Form,
  Input,
  DatePicker,
  Select,
  Button,
  Checkbox,
  Space,
  Card,
  Row,
  Col,
  message,
} from 'antd';
import { PlusOutlined, CloseOutlined } from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
import { Todo, CreateTodoInput, UpdateTodoInput, Priority } from '@/types/todo';
import { useTodoStore } from '@/store/todoStore';

const { TextArea } = Input;
const { RangePicker } = DatePicker;

interface TodoFormProps {
  todo?: Todo;
  onSuccess?: () => void;
}

export const TodoForm = ({ todo, onSuccess }: TodoFormProps) => {
  const navigate = useNavigate();
  const { addTodo, updateTodo, isLoading } = useTodoStore();
  const [form] = Form.useForm();
  const [tags, setTags] = useState<string[]>(todo?.tags || []);
  const [inputVisible, setInputVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    if (todo) {
      form.setFieldsValue({
        ...todo,
        due_date: todo.due_date ? dayjs(todo.due_date) : null,
      });
      setTags(todo.tags || []);
    }
  }, [todo, form]);

  const handleSubmit = async (values: Record<string, unknown>) => {
    try {
      const input: CreateTodoInput | UpdateTodoInput = {
        title: values.title as string,
        description: values.description as string,
        due_date: values.due_date ? (values.due_date as Dayjs).toISOString() : undefined,
        priority: values.priority as Priority,
        tags,
        is_recurring: values.is_recurring as boolean,
        recurrence_pattern: values.is_recurring
          ? {
              type: values.recurrence_type as string,
              interval: 1,
            }
          : undefined,
      };

      if (todo) {
        await updateTodo(todo.id, input as UpdateTodoInput);
        message.success('待办更新成功');
      } else {
        await addTodo(input as CreateTodoInput);
        message.success('待办创建成功');
        form.resetFields();
        setTags([]);
      }

      onSuccess?.();
    } catch (error: unknown) {
      message.error((error as Error).message);
    }
  };

  const handleInputConfirm = () => {
    if (inputValue && !tags.includes(inputValue)) {
      setTags([...tags, inputValue]);
    }
    setInputVisible(false);
    setInputValue('');
  };

  const handleTagClose = (removedTag: string) => {
    setTags(tags.filter((tag) => tag !== removedTag));
  };

  const priorityOptions = [
    { label: '低', value: 'low' },
    { label: '中', value: 'medium' },
    { label: '高', value: 'high' },
  ];

  const recurrenceOptions = [
    { label: '每天', value: 'daily' },
    { label: '每周', value: 'weekly' },
    { label: '每月', value: 'monthly' },
  ];

  return (
    <Card>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          priority: 'medium',
          is_recurring: false,
        }}
      >
        <Form.Item
          name="title"
          label="标题"
          rules={[{ required: true, message: '请输入待办标题' }]}
        >
          <Input placeholder="输入待办标题" />
        </Form.Item>

        <Form.Item name="description" label="描述">
          <TextArea rows={3} placeholder="输入待办描述（可选）" />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="due_date" label="截止日期">
              <DatePicker
                showTime
                style={{ width: '100%' }}
                placeholder="选择截止日期"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="priority" label="优先级">
              <Select options={priorityOptions} />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="标签">
          <Space className="w-full" wrap>
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm"
              >
                {tag}
                <CloseOutlined
                  className="ml-1 cursor-pointer hover:text-blue-900"
                  onClick={() => handleTagClose(tag)}
                />
              </span>
            ))}
            {inputVisible ? (
              <Input
                type="text"
                size="small"
                className="w-20"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onBlur={handleInputConfirm}
                onPressEnter={handleInputConfirm}
              />
            ) : (
              <Button
                type="dashed"
                size="small"
                icon={<PlusOutlined />}
                onClick={() => setInputVisible(true)}
              >
                添加标签
              </Button>
            )}
          </Space>
        </Form.Item>

        <Form.Item name="is_recurring" valuePropName="checked">
          <Checkbox>设置为重复任务</Checkbox>
        </Form.Item>

        <Form.Item
          noStyle
          shouldUpdate={(prevValues, curValues) =>
            prevValues.is_recurring !== curValues.is_recurring
          }
        >
          {({ getFieldValue }) =>
            getFieldValue('is_recurring') && (
              <Form.Item name="recurrence_type" label="重复频率">
                <Select options={recurrenceOptions} />
              </Form.Item>
            )
          }
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={isLoading}>
              {todo ? '更新' : '创建'}待办
            </Button>
            <Button onClick={() => navigate('/todos')}>取消</Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

import dayjs from 'dayjs';
