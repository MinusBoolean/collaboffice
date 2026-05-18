import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Form, Input, Select, DatePicker, Space, Button, Avatar, Tag, Typography, message, Modal, Popconfirm } from 'antd';
import { LeftOutlined, SaveOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { taskService } from '@services/task.service';
import { commentService } from '@services/comment.service';
import { tagService } from '@services/tag.service';
import { userService } from '@services/user.service';
import dayjs from 'dayjs';
import { useAuthStore } from '@store/authStore';

interface Task {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  dueDate?: string;
  creator: any;
  assignee?: any;
  tags: Array<{ id: string; name: string; color: string }>;
  comments?: any[];
}

const TaskDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: currentUser } = useAuthStore();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form] = Form.useForm();
  const [commentContent, setCommentContent] = useState('');
  const [tags, setTags] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [replyTo, setReplyTo] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    loadTask();
    loadTags();
    loadUsers();
  }, [id]);

  const loadTask = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await taskService.findById(id);
      setTask(response.data);
      form.setFieldsValue({
        title: response.data.title,
        description: response.data.description,
        status: response.data.status,
        priority: response.data.priority,
        dueDate: response.data.dueDate ? dayjs(response.data.dueDate) : null,
        assigneeId: response.data.assignee?.id,
        tagIds: response.data.tags?.map((t: any) => t.id),
      });
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '加载任务失败');
    } finally {
      setLoading(false);
    }
  };

  const loadTags = async () => {
    try {
      const response = await tagService.findAll();
      setTags(response.data);
    } catch (error) {
      console.error('加载标签失败', error);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await userService.findAll({ pageSize: 1000, status: 'ACTIVE' });
      setUsers(response.data.users);
    } catch (error) {
      console.error('加载用户失败', error);
    }
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      if (!id) return;

      await taskService.update(id, {
        ...values,
        dueDate: values.dueDate ? values.dueDate.toISOString() : undefined,
      });

      message.success('任务已更新');
      setEditing(false);
      loadTask();
    } catch (error: any) {
      if (error.response) {
        message.error(error.response.data.error.message);
      }
    }
  };

  const handleAddComment = async () => {
    if (!commentContent.trim() || !id) return;

    try {
      await commentService.create(id, commentContent, replyTo?.id);
      message.success('评论已添加');
      setCommentContent('');
      setReplyTo(null);
      loadTask();
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '添加评论失败');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await commentService.delete(commentId);
      message.success('评论已删除');
      loadTask();
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '删除评论失败');
    }
  };

  const statusMap: Record<string, string> = {
    TODO: '待处理',
    IN_PROGRESS: '进行中',
    REVIEW: '审查中',
    DONE: '已完成',
  };

  const priorityMap: Record<string, string> = {
    LOW: '低',
    MEDIUM: '中',
    HIGH: '高',
    URGENT: '紧急',
  };

  if (!task) return null;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        {/* 头部导航 */}
        <Space>
          <Button icon={<LeftOutlined />} onClick={() => navigate('/tasks')}>
            返回列表
          </Button>
          <Typography.Title level={4} style={{ margin: 0 }}>{task.title}</Typography.Title>
        </Space>

        {/* 任务基本信息 */}
        <Card
          title="任务详情"
          extra={
            <Space>
              {!editing ? (
                <Button icon={<EditOutlined />} onClick={() => setEditing(true)}>
                  编辑任务
                </Button>
              ) : (
                <Space>
                  <Button icon={<SaveOutlined />} type="primary" onClick={handleSave}>
                    保存
                  </Button>
                  <Button onClick={() => setEditing(false)}>取消</Button>
                </Space>
              )}
            </Space>
          }
        >
          <Form form={form} layout="vertical" disabled={!editing}>
            <Form.Item
              name="title"
              label="任务标题"
              rules={[{ required: true, message: '请输入任务标题' }]}
            >
              <Input />
            </Form.Item>

            <Form.Item name="description" label="任务描述">
              <Input.TextArea rows={6} />
            </Form.Item>

            <Space wrap>
              <Form.Item name="status" label="状态" style={{ width: 200 }}>
                <Select>
                  <Select.Option value="TODO">待处理</Select.Option>
                  <Select.Option value="IN_PROGRESS">进行中</Select.Option>
                  <Select.Option value="REVIEW">审查中</Select.Option>
                  <Select.Option value="DONE">已完成</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item name="priority" label="优先级" style={{ width: 200 }}>
                <Select>
                  <Select.Option value="LOW">低</Select.Option>
                  <Select.Option value="MEDIUM">中</Select.Option>
                  <Select.Option value="HIGH">高</Select.Option>
                  <Select.Option value="URGENT">紧急</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item name="assigneeId" label="负责人" style={{ width: 200 }}>
                <Select placeholder="请选择负责人" allowClear>
                  {users.map((user) => (
                    <Select.Option key={user.id} value={user.id}>
                      {user.firstName} {user.lastName}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item name="dueDate" label="截止日期" style={{ width: 200 }}>
                <DatePicker placeholder="请选择" />
              </Form.Item>
            </Space>
          </Form>
        </Card>

        {/* 标签 */}
        <Card title="标签" size="small">
          <Space wrap>
            {task.tags?.length > 0 ? (
              task.tags.map((tag) => (
                <Tag key={tag.id} color={tag.color}>{tag.name}</Tag>
              ))
            ) : (
              <Typography.Text type="secondary">暂无标签</Typography.Text>
            )}
          </Space>
        </Card>

        {/* 评论区 */}
        <Card
          title={
            <Space>
              <span>评论</span>
              <Tag color="blue">{task.comments?.length || 0}</Tag>
            </Space>
          }
        >
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            {/* 添加评论 */}
            {replyTo && (
              <div style={{ marginBottom: 8 }}>
                <Tag color="blue">回复：{replyTo.name}</Tag>
                <Button
                  type="link"
                  size="small"
                  onClick={() => setReplyTo(null)}
                >
                  取消回复
                </Button>
              </div>
            )}

            <Space.Compact style={{ width: '100%' }}>
              <Input.TextArea
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                placeholder="写下你的评论..."
                rows={3}
              />
              <Button type="primary" onClick={handleAddComment} disabled={!commentContent.trim()}>
                发送
              </Button>
            </Space.Compact>

            {/* 评论列表 */}
            {task.comments?.map((comment: any) => (
              <div key={comment.id} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', gap: 12 }}>
                  <Avatar icon={comment.user.firstName?.[0]} />
                  <div>
                    <div style={{ marginBottom: 4 }}>
                      <strong>{`${comment.user.firstName} ${comment.user.lastName}`}</strong>
                      <span style={{ marginLeft: 8, color: '#999', fontSize: 12 }}>
                        {dayjs(comment.createdAt).format('YYYY-MM-DD HH:mm')}
                      </span>
                    </div>
                    <div style={{ background: '#f5f5f5', padding: '8px 12px', borderRadius: 4 }}>
                      {comment.content}
                    </div>
                    <Space style={{ marginTop: 4 }} size="large">
                      <span 
                        style={{ cursor: 'pointer', color: '#1890ff' }}
                        onClick={() => setReplyTo({ id: comment.id, name: `${comment.user.firstName} ${comment.user.lastName}` })}
                      >
                        回复
                      </span>
                      {comment.user.id === currentUser?.id && (
                        <Popconfirm
                          title="确定要删除该评论吗？"
                          onConfirm={() => handleDeleteComment(comment.id)}
                        >
                          <span style={{ cursor: 'pointer', color: '#ff4d4f' }}>删除</span>
                        </Popconfirm>
                      )}
                    </Space>
                  </div>
                </div>

                {/* 回复列表 */}
                {comment.replies?.map((reply: any) => (
                  <div key={reply.id} style={{ marginBottom: 16, marginLeft: 48 }}>
                    <div style={{ display: 'flex', gap: 12 }}>
                      <Avatar icon={reply.user.firstName?.[0]} />
                      <div>
                        <div style={{ marginBottom: 4 }}>
                          <strong>{`${reply.user.firstName} ${reply.user.lastName}`}</strong>
                          <span style={{ marginLeft: 8, color: '#999', fontSize: 12 }}>
                            {dayjs(reply.createdAt).format('YYYY-MM-DD HH:mm')}
                          </span>
                        </div>
                        <div style={{ background: '#f5f5f5', padding: '8px 12px', borderRadius: 4 }}>
                          {reply.content}
                        </div>
                        {comment.user.id === currentUser?.id && (
                          <Popconfirm
                            key="delete"
                            title="确定要删除该评论吗？"
                            onConfirm={() => handleDeleteComment(reply.id)}
                          >
                            <span style={{ cursor: 'pointer', color: '#ff4d4f', marginTop: 4, display: 'inline-block' }}>删除</span>
                          </Popconfirm>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </Space>
        </Card>
      </Space>
    </div>
  );
};

export default TaskDetail;
