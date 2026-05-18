import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Space, Tag, Input, Select, Modal, Form, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { userService } from '@services/user.service';
import { roleService } from '@services/role.service';
import { departmentService } from '@services/department.service';

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  status: string;
  roles: Array<{ id: string; name: string }>;
  departments: Array<{ id: string; name: string }>;
  createdAt: string;
}

const UserListPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [form] = Form.useForm();

  useEffect(() => {
    loadRoles();
    loadDepartments();
  }, []);

  useEffect(() => {
    loadUsers();
  }, [page, pageSize, search, statusFilter]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await userService.findAll({
        page,
        pageSize,
        search: search || undefined,
        status: statusFilter,
      });
      setUsers(response.data.users);
      setTotal(response.data.total);
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '加载用户列表失败');
    } finally {
      setLoading(false);
    }
  };

  const loadRoles = async () => {
    try {
      const response = await roleService.findAll();
      setRoles(response.data);
    } catch (error) {
      console.error('加载角色列表失败', error);
    }
  };

  const loadDepartments = async () => {
    try {
      const response = await departmentService.getAll();
      setDepartments(response.data);
    } catch (error) {
      console.error('加载部门列表失败', error);
    }
  };

  const handleCreate = () => {
    setEditingUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    form.setFieldsValue({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      status: user.status,
      roleIds: user.roles.map(r => r.id),
      departmentIds: user.departments.map(d => d.id),
    });
    setModalVisible(true);
  };

  const handleDelete = async (userId: string) => {
    try {
      await userService.delete(userId);
      message.success('用户已删除');
      loadUsers();
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingUser) {
        await userService.update(editingUser.id, values);
        message.success('用户已更新');
      } else {
        await userService.create(values);
        message.success('用户已创建');
      }
      setModalVisible(false);
      loadUsers();
    } catch (error: any) {
      if (error.response) {
        message.error(error.response.data.error.message);
      }
    }
  };

  const statusMap: Record<string, { color: string; text: string }> = {
    PENDING: { color: 'orange', text: '待激活' },
    ACTIVE: { color: 'green', text: '正常' },
    INACTIVE: { color: 'default', text: '停用' },
    SUSPENDED: { color: 'red', text: '暂停' },
  };

  const columns = [
    {
      title: '用户',
      dataIndex: 'email',
      key: 'user',
      render: (_: string, record: User) => (
        <Space>
          <div>
            <div>{record.firstName} {record.lastName}</div>
            <div style={{ fontSize: 12, color: '#999' }}>{record.email}</div>
          </div>
        </Space>
      ),
    },
    {
      title: '角色',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: Array<{ name: string }>) => (
        <Space wrap>
          {roles.map((role) => (
            <Tag key={role.name} color="blue">{role.name}</Tag>
          ))}
        </Space>
      ),
    },
    {
      title: '部门',
      dataIndex: 'departments',
      key: 'departments',
      render: (departments: Array<{ name: string }>) => (
        <Space wrap>
          {departments.slice(0, 2).map((dept) => (
            <Tag key={dept.name} color="green">{dept.name}</Tag>
          ))}
          {departments.length > 2 && <Tag>+{departments.length - 2}</Tag>}
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const config = statusMap[status] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '注册时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (createdAt: string) => new Date(createdAt).toLocaleDateString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: User) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除该用户吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Card
        title="用户管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新建用户
          </Button>
        }
      >
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          {/* 搜索和筛选 */}
          <Space>
            <Input
              placeholder="搜索邮箱、姓名"
              prefix={<SearchOutlined />}
              style={{ width: 250 }}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
            />
            <Select
              placeholder="状态筛选"
              style={{ width: 120 }}
              onChange={setStatusFilter}
              allowClear
            >
              <Select.Option value="PENDING">待激活</Select.Option>
              <Select.Option value="ACTIVE">正常</Select.Option>
              <Select.Option value="INACTIVE">停用</Select.Option>
              <Select.Option value="SUSPENDED">暂停</Select.Option>
            </Select>
          </Space>

          {/* 用户列表 */}
          <Table
            columns={columns}
            dataSource={users}
            loading={loading}
            rowKey="id"
            pagination={{
              current: page,
              pageSize,
              total,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条`,
              onChange: (page, pageSize) => {
                setPage(page);
                setPageSize(pageSize);
              },
            }}
          />
        </Space>
      </Card>

      {/* 创建/编辑用户模态框 */}
      <Modal
        title={editingUser ? '编辑用户' : '新建用户'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ status: 'ACTIVE' }}
        >
          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' },
            ]}
          >
            <Input placeholder="请输入邮箱" disabled={!!editingUser} />
          </Form.Item>

          {!editingUser && (
            <Form.Item
              name="password"
              label="密码"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 8, message: '密码至少 8 位' },
                { pattern: /[A-Z]/, message: '密码需包含大写字母' },
                { pattern: /[0-9]/, message: '密码需包含数字' },
              ]}
            >
              <Input.Password placeholder="请输入密码" />
            </Form.Item>
          )}

          <Form.Item
            name="firstName"
            label="名字"
            rules={[{ required: true, message: '请输入名字' }]}
          >
            <Input placeholder="请输入名字" />
          </Form.Item>

          <Form.Item
            name="lastName"
            label="姓氏"
            rules={[{ required: true, message: '请输入姓氏' }]}
          >
            <Input placeholder="请输入姓氏" />
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              <Select.Option value="PENDING">待激活</Select.Option>
              <Select.Option value="ACTIVE">正常</Select.Option>
              <Select.Option value="INACTIVE">停用</Select.Option>
              <Select.Option value="SUSPENDED">暂停</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="roleIds"
            label="角色"
          >
            <Select mode="multiple" placeholder="请选择角色">
              {roles.map((role) => (
                <Select.Option key={role.id} value={role.id}>
                  {role.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="departmentIds"
            label="部门"
          >
            <Select mode="multiple" placeholder="请选择部门">
              {departments.map((dept) => (
                <Select.Option key={dept.id} value={dept.id}>
                  {dept.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default UserListPage;
