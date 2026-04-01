import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Switch,
  Tag,
  message,
  Popconfirm,
  Tooltip,
  Card,
  Empty,
} from 'antd'
import {
  Plus,
  Edit3,
  Trash2,
  Copy,
  Users,
  Search,
  Filter,
} from 'lucide-react'
import { usersApi } from '../services/api'
import { User, PaginatedResponse } from '../types'

export default function UsersPage() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [form] = Form.useForm()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['users', page, pageSize, search],
    queryFn: async () => {
      const res = await usersApi.list({ page, page_size: pageSize, search })
      return res.data as PaginatedResponse<User>
    },
  })

  const createMutation = useMutation({
    mutationFn: (values: any) => usersApi.create(values),
    onSuccess: () => {
      message.success('创建成功')
      setModalOpen(false)
      form.resetFields()
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || '创建失败')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: number; values: any }) =>
      usersApi.update(id, values),
    onSuccess: () => {
      message.success('更新成功')
      setModalOpen(false)
      setEditingUser(null)
      form.resetFields()
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || '更新失败')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => usersApi.delete(id),
    onSuccess: () => {
      message.success('删除成功')
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })

  const toggleMutation = useMutation({
    mutationFn: (id: number) => usersApi.toggle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })

  const handleAdd = () => {
    setEditingUser(null)
    form.resetFields()
    setModalOpen(true)
  }

  const handleEdit = (user: User) => {
    setEditingUser(user)
    form.setFieldsValue(user)
    setModalOpen(true)
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    if (editingUser) {
      updateMutation.mutate({ id: editingUser.id, values })
    } else {
      createMutation.mutate(values)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    message.success('已复制到剪贴板')
  }

  const columns = [
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
      render: (text: string, record: User) => (
        <div className="flex items-center gap-3">
          <div 
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium"
            style={{
              background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
            }}
          >
            {text.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-medium text-white">{text}</div>
            <div className="text-xs text-slate-500">{record.remark || 'No description'}</div>
          </div>
        </div>
      ),
    },
    {
      title: '端口',
      dataIndex: 'port',
      key: 'port',
      width: 100,
      render: (port: number) => (
        <span className="font-mono text-cyan-400">{port}</span>
      ),
    },
    {
      title: '协议',
      dataIndex: 'protocol',
      key: 'protocol',
      width: 120,
      render: (protocol: string) => {
        const colors: Record<string, { bg: string; text: string }> = {
          vmess: { bg: 'rgba(99, 102, 241, 0.15)', text: '#818CF8' },
          vless: { bg: 'rgba(16, 185, 129, 0.15)', text: '#34D399' },
          trojan: { bg: 'rgba(245, 158, 11, 0.15)', text: '#FBBF24' },
        }
        const style = colors[protocol] || colors.vmess
        return (
          <Tag style={{ background: style.bg, color: style.text, border: 'none' }}>
            {protocol.toUpperCase()}
          </Tag>
        )
      },
    },
    {
      title: 'UUID',
      dataIndex: 'uuid',
      key: 'uuid',
      ellipsis: true,
      render: (uuid: string) => (
        <div className="flex items-center gap-2">
          <Tooltip title={uuid}>
            <span className="font-mono text-sm text-slate-400">{uuid.slice(0, 8)}...</span>
          </Tooltip>
          <span
            className="p-1.5 rounded-md cursor-pointer transition-all duration-200 hover:bg-indigo-500/20"
            onClick={() => copyToClipboard(uuid)}
          >
            <Copy className="w-3.5 h-3.5 text-slate-500 hover:text-indigo-400" />
          </span>
        </div>
      ),
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 100,
      render: (enabled: boolean, record: User) => (
        <Switch
          checked={enabled}
          onChange={() => toggleMutation.mutate(record.id)}
          loading={toggleMutation.isPending}
          style={{
            background: enabled ? '#10B981' : undefined,
          }}
        />
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: User) => (
        <div className="flex items-center gap-1">
          <span
            className="p-2 rounded-md cursor-pointer transition-all duration-200 hover:bg-indigo-500/20"
            onClick={() => handleEdit(record)}
          >
            <Edit3 className="w-4 h-4 text-slate-400 hover:text-indigo-400" />
          </span>
          <Popconfirm
            title="确定删除该用户？"
            description="删除后数据将无法恢复"
            onConfirm={() => deleteMutation.mutate(record.id)}
            okButtonProps={{ danger: true }}
          >
            <span className="p-2 rounded-md cursor-pointer transition-all duration-200 hover:bg-red-500/20">
              <Trash2 className="w-4 h-4 text-slate-400 hover:text-red-400" />
            </span>
          </Popconfirm>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
            }}
          >
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">用户管理</h1>
            <p className="text-slate-400 text-sm">管理代理用户账号</p>
          </div>
        </div>
        <Button 
          type="primary" 
          icon={<Plus className="w-4 h-4" />} 
          onClick={handleAdd}
          className="flex items-center gap-2"
        >
          添加用户
        </Button>
      </div>

      {/* Filters */}
      <Card className="glass">
        <div className="flex items-center gap-4">
          <div 
            className="flex items-center gap-3 px-4 py-2 rounded-xl flex-1 max-w-md"
            style={{
              background: 'rgba(26, 32, 53, 0.8)',
              border: '1px solid rgba(148, 163, 184, 0.1)',
            }}
          >
            <Search className="w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="搜索用户名..."
              className="bg-transparent border-none outline-none text-white placeholder-slate-500 flex-1"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button icon={<Filter className="w-4 h-4" />}>
            筛选
          </Button>
        </div>
      </Card>

      {/* Table */}
      <Card className="glass">
        <Table
          columns={columns}
          dataSource={data?.data}
          rowKey="id"
          loading={isLoading}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={<span className="text-slate-500">暂无用户数据</span>}
              >
                <Button type="primary" onClick={handleAdd}>
                  添加第一个用户
                </Button>
              </Empty>
            ),
          }}
          pagination={{
            current: page,
            pageSize,
            total: data?.total,
            onChange: (p, ps) => {
              setPage(p)
              setPageSize(ps)
            },
            showSizeChanger: true,
            showTotal: (total) => (
              <span className="text-slate-400">共 {total} 条记录</span>
            ),
          }}
        />
      </Card>

      {/* Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            {editingUser ? <Edit3 className="w-5 h-5 text-indigo-400" /> : <Plus className="w-5 h-5 text-indigo-400" />}
            <span>{editingUser ? '编辑用户' : '添加用户'}</span>
          </div>
        }
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setModalOpen(false)
          setEditingUser(null)
          form.resetFields()
        }}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okText={editingUser ? '保存' : '创建'}
        cancelText="取消"
        width={520}
      >
        <Form form={form} layout="vertical" className="mt-6">
          <Form.Item
            name="username"
            label={<span className="text-slate-300">用户名</span>}
            rules={[{ required: !editingUser, message: '请输入用户名' }]}
          >
            <Input placeholder="请输入用户名" disabled={!!editingUser} />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span className="text-slate-300">密码</span>}
            rules={[{ required: !editingUser, message: '请输入密码' }]}
          >
            <Input.Password
              placeholder={editingUser ? '留空表示不修改' : '请输入密码'}
            />
          </Form.Item>

          <Form.Item 
            name="protocol" 
            label={<span className="text-slate-300">协议</span>}
            initialValue="vmess"
          >
            <Select>
              <Select.Option value="vmess">VMess</Select.Option>
              <Select.Option value="vless">VLESS</Select.Option>
              <Select.Option value="trojan">Trojan</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item 
            name="traffic_limit" 
            label={<span className="text-slate-300">流量限制 (字节，0 表示不限制)</span>}
          >
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>

          <Form.Item 
            name="remark" 
            label={<span className="text-slate-300">备注</span>}
          >
            <Input.TextArea placeholder="备注信息" rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
