import React, { useState, useEffect } from 'react';
import { Card, Button, Tree, Space, Modal, Form, Input, Select, message, Popconfirm, InputNumber } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ApartmentOutlined } from '@ant-design/icons';
import { departmentService } from '@services/department.service';
import { userService } from '@services/user.service';

interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  level: number;
  parentId?: string;
  manager?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  children?: Department[];
}

const DepartmentTree: React.FC = () => {
  const [treeData, setTreeData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [departments, setDepartments] = useState<any[]>([]);
  const [managers, setManagers] = useState<any[]>([]);
  const [form] = Form.useForm();

  useEffect(() => {
    loadDepartments();
    loadManagers();
  }, []);

  const loadDepartments = async () => {
    try {
      setLoading(true);
      const response = await departmentService.getTree();
      setTreeData(response.data);
      const allDepts = await departmentService.getAll();
      setDepartments(allDepts.data);
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '加载部门树失败');
    } finally {
      setLoading(false);
    }
  };

  const loadManagers = async () => {
    try {
      const response = await userService.findAll({ pageSize: 1000, status: 'ACTIVE' });
      setManagers(response.data.users);
    } catch (error) {
      console.error('加载用户列表失败', error);
    }
  };

  const handleCreate = () => {
    setEditingDept(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (dept: Department) => {
    setEditingDept(dept);
    form.setFieldsValue({
      name: dept.name,
      code: dept.code,
      description: dept.description,
      parentId: dept.parentId,
      managerId: dept.manager?.id,
      sortOrder: dept.level,
    });
    setModalVisible(true);
  };

  const handleDelete = async (deptId: string) => {
    try {
      await departmentService.delete(deptId);
      message.success('部门已删除');
      loadDepartments();
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingDept) {
        await departmentService.update(editingDept.id, values);
        message.success('部门已更新');
      } else {
        await departmentService.create(values);
        message.success('部门已创建');
      }
      setModalVisible(false);
      loadDepartments();
    } catch (error: any) {
      if (error.response) {
        message.error(error.response.data.error.message);
      }
    }
  };

  const treeDataWithActions = (data: any[]) => {
    return data.map((item: any) => ({
      title: (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          paddingRight: 24,
        }}>
          <Space>
            <ApartmentOutlined />
            <span>{item.name}</span>
            <span style={{ fontSize: 12, color: '#999' }}>({item.code})</span>
          </Space>
          <Space>
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(item)}
            />
            <Popconfirm
              title="确定要删除该部门吗？"
              onConfirm={() => handleDelete(item.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button type="text" size="small" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          </Space>
        </div>
      ),
      key: item.id,
      children: item.children ? treeDataWithActions(item.children) : [],
    }));
  };

  return (
    <>
      <Card
        title="部门管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新建部门
          </Button>
        }
      >
        <Tree
          treeData={treeDataWithActions(treeData)}
          blockNode
          defaultExpandAll
        />
      </Card>

      {/* 创建/编辑部门模态框 */}
      <Modal
        title={editingDept ? '编辑部门' : '新建部门'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="部门名称"
            rules={[{ required: true, message: '请输入部门名称' }]}
          >
            <Input placeholder="请输入部门名称" />
          </Form.Item>

          <Form.Item
            name="code"
            label="部门编码"
            rules={[{ required: true, message: '请输入部门编码' }]}
          >
            <Input placeholder="请输入部门编码" disabled={!!editingDept} />
          </Form.Item>

          <Form.Item
            name="description"
            label="描述"
          >
            <Input.TextArea rows={3} placeholder="请输入部门描述" />
          </Form.Item>

          <Form.Item
            name="parentId"
            label="父部门"
          >
            <Select placeholder="请选择父部门" allowClear>
              {departments
                .filter((d) => !editingDept || d.id !== editingDept.id)
                .map((dept) => (
                  <Select.Option key={dept.id} value={dept.id} disabled={dept.id === editingDept?.id}>
                    {'  '.repeat(dept.level - 1)}
                    {dept.name}
                  </Select.Option>
                ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="managerId"
            label="部门负责人"
          >
            <Select placeholder="请选择负责人" allowClear>
              {managers.map((user) => (
                <Select.Option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName} ({user.email})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="sortOrder"
            label="排序"
            initialValue={0}
          >
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default DepartmentTree;
