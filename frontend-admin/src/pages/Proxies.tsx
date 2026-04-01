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
  Tag,
  message,
  Popconfirm,
  Card,
  Tabs,
  Empty,
  Space,
} from 'antd'
import {
  Plus,
  Edit3,
  Trash2,
  Zap,
  Globe,
  Layers,
  Signal,
} from 'lucide-react'
import { proxiesApi, proxyGroupsApi } from '../services/api'
import { Proxy, ProxyGroup, PaginatedResponse } from '../types'

export default function ProxiesPage() {
  const [activeTab, setActiveTab] = useState('proxies')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [modalOpen, setModalOpen] = useState(false)
  const [groupModalOpen, setGroupModalOpen] = useState(false)
  const [editingProxy, setEditingProxy] = useState<Proxy | null>(null)
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([])
  const [form] = Form.useForm()
  const [groupForm] = Form.useForm()
  const queryClient = useQueryClient()

  const { data: proxiesData, isLoading } = useQuery({
    queryKey: ['proxies', page, pageSize],
    queryFn: async () => {
      const res = await proxiesApi.list({ page, page_size: pageSize })
      return res.data as PaginatedResponse<Proxy>
    },
  })

  const { data: groupsData } = useQuery({
    queryKey: ['proxy-groups'],
    queryFn: async () => {
      const res = await proxyGroupsApi.list()
      return res.data.data as ProxyGroup[]
    },
  })

  const createProxyMutation = useMutation({
    mutationFn: (values: any) => proxiesApi.create(values),
    onSuccess: () => {
      message.success('创建成功')
      setModalOpen(false)
      form.resetFields()
      queryClient.invalidateQueries({ queryKey: ['proxies'] })
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || '创建失败')
    },
  })

  const updateProxyMutation = useMutation({
    mutationFn: ({ id, values }: { id: number; values: any }) =>
      proxiesApi.update(id, values),
    onSuccess: () => {
      message.success('更新成功')
      setModalOpen(false)
      setEditingProxy(null)
      form.resetFields()
      queryClient.invalidateQueries({ queryKey: ['proxies'] })
    },
  })

  const deleteProxyMutation = useMutation({
    mutationFn: (id: number) => proxiesApi.delete(id),
    onSuccess: () => {
      message.success('删除成功')
      queryClient.invalidateQueries({ queryKey: ['proxies'] })
    },
  })

  const testLatencyMutation = useMutation({
    mutationFn: (ids: number[]) => proxiesApi.testLatency(ids),
    onSuccess: (res) => {
      const results = res.data?.data || {}
      const count = Object.keys(results).length
      message.success(`测速完成，已测试 ${count} 个节点`)
      queryClient.invalidateQueries({ queryKey: ['proxies'] })
      setSelectedRowKeys([])
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || '测速失败，请稍后重试')
    },
  })

  const createGroupMutation = useMutation({
    mutationFn: (values: any) => proxyGroupsApi.create(values),
    onSuccess: () => {
      message.success('创建成功')
      setGroupModalOpen(false)
      groupForm.resetFields()
      queryClient.invalidateQueries({ queryKey: ['proxy-groups'] })
    },
  })

  const deleteGroupMutation = useMutation({
    mutationFn: (id: number) => proxyGroupsApi.delete(id),
    onSuccess: () => {
      message.success('删除成功')
      queryClient.invalidateQueries({ queryKey: ['proxy-groups'] })
    },
  })

  const getLatencyColor = (latency: number) => {
    if (latency < 0) return { bg: 'rgba(100, 116, 139, 0.15)', text: '#64748B' }
    if (latency < 100) return { bg: 'rgba(16, 185, 129, 0.15)', text: '#34D399' }
    if (latency < 300) return { bg: 'rgba(245, 158, 11, 0.15)', text: '#FBBF24' }
    return { bg: 'rgba(239, 68, 68, 0.15)', text: '#F87171' }
  }

  const columns = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Proxy) => (
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #06B6D4 0%, #22D3EE 100%)',
            }}
          >
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-medium text-white">{text}</div>
            <div className="text-xs text-slate-500">{record.server}:{record.port}</div>
          </div>
        </div>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => (
        <Tag style={{ 
          background: 'rgba(59, 130, 246, 0.15)', 
          color: '#60A5FA', 
          border: 'none' 
        }}>
          {type.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: '延迟',
      dataIndex: 'latency',
      key: 'latency',
      width: 120,
      render: (latency: number) => {
        const style = getLatencyColor(latency)
        return (
          <div className="flex items-center gap-2">
            <Signal className="w-4 h-4" style={{ color: style.text }} />
            <Tag style={{ background: style.bg, color: style.text, border: 'none' }}>
              {latency < 0 ? '未测试' : `${latency}ms`}
            </Tag>
          </div>
        )
      },
    },
    {
      title: '分组',
      dataIndex: 'group_id',
      key: 'group_id',
      width: 140,
      render: (groupId: number | null) => {
        const group = groupsData?.find(g => g.id === groupId)
        return group ? (
          <Tag style={{ 
            background: 'rgba(139, 92, 246, 0.15)', 
            color: '#A78BFA', 
            border: 'none' 
          }}>
            {group.name}
          </Tag>
        ) : (
          <span className="text-slate-500">-</span>
        )
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: Proxy) => (
        <div className="flex items-center gap-1">
          <span
            className="p-2 rounded-md cursor-pointer transition-all duration-200 hover:bg-indigo-500/20"
            onClick={() => {
              setEditingProxy(record)
              form.setFieldsValue({
                ...record,
                settings: record.settings ? JSON.parse(record.settings) : {},
              })
              setModalOpen(true)
            }}
          >
            <Edit3 className="w-4 h-4 text-slate-400 hover:text-indigo-400" />
          </span>
          <Popconfirm
            title="确定删除该节点？"
            onConfirm={() => deleteProxyMutation.mutate(record.id)}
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

  const groupColumns = [
    { 
      title: '名称', 
      dataIndex: 'name', 
      key: 'name',
      render: (text: string) => (
        <div className="flex items-center gap-3">
          <div 
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(139, 92, 246, 0.2)' }}
          >
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <span className="font-medium text-white">{text}</span>
        </div>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag style={{ 
          background: 'rgba(99, 102, 241, 0.15)', 
          color: '#818CF8', 
          border: 'none' 
        }}>
          {type}
        </Tag>
      ),
    },
    {
      title: '节点数',
      key: 'count',
      render: (_: any, record: ProxyGroup) => (
        <span className="text-cyan-400 font-mono">{record.proxies?.length || 0}</span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: any, record: ProxyGroup) => (
        <Popconfirm
          title="确定删除该分组？"
          onConfirm={() => deleteGroupMutation.mutate(record.id)}
          okButtonProps={{ danger: true }}
        >
          <span className="p-2 rounded-md cursor-pointer transition-all duration-200 hover:bg-red-500/20 inline-flex">
            <Trash2 className="w-4 h-4 text-slate-400 hover:text-red-400" />
          </span>
        </Popconfirm>
      ),
    },
  ]

  const tabItems = [
    {
      key: 'proxies',
      label: (
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4" />
          <span>代理节点</span>
        </div>
      ),
      children: (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Space>
              <Button
                type="primary"
                icon={<Plus className="w-4 h-4" />}
                onClick={() => {
                  setEditingProxy(null)
                  form.resetFields()
                  setModalOpen(true)
                }}
              >
                添加节点
              </Button>
              <Button
                icon={<Zap className="w-4 h-4" />}
                onClick={() => testLatencyMutation.mutate(selectedRowKeys)}
                disabled={selectedRowKeys.length === 0}
                loading={testLatencyMutation.isPending}
              >
                批量测速
              </Button>
            </Space>
            {selectedRowKeys.length > 0 && (
              <span className="text-slate-400 text-sm">
                已选择 {selectedRowKeys.length} 个节点
              </span>
            )}
          </div>
          <Table
            columns={columns}
            dataSource={proxiesData?.data}
            rowKey="id"
            loading={isLoading}
            rowSelection={{
              selectedRowKeys,
              onChange: (keys) => setSelectedRowKeys(keys as number[]),
            }}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={<span className="text-slate-500">暂无节点数据</span>}
                >
                  <Button type="primary" onClick={() => setModalOpen(true)}>
                    添加第一个节点
                  </Button>
                </Empty>
              ),
            }}
            pagination={{
              current: page,
              pageSize,
              total: proxiesData?.total,
              onChange: (p, ps) => {
                setPage(p)
                setPageSize(ps)
              },
              showSizeChanger: true,
              showTotal: (total) => (
                <span className="text-slate-400">共 {total} 个节点</span>
              ),
            }}
          />
        </div>
      ),
    },
    {
      key: 'groups',
      label: (
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4" />
          <span>代理分组</span>
        </div>
      ),
      children: (
        <div className="space-y-4">
          <Button
            type="primary"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              groupForm.resetFields()
              setGroupModalOpen(true)
            }}
          >
            添加分组
          </Button>
          <Table
            columns={groupColumns}
            dataSource={groupsData}
            rowKey="id"
            pagination={false}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={<span className="text-slate-500">暂无分组数据</span>}
                />
              ),
            }}
          />
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #06B6D4 0%, #22D3EE 100%)',
          }}
        >
          <Globe className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">节点管理</h1>
          <p className="text-slate-400 text-sm">管理代理节点和分组</p>
        </div>
      </div>

      {/* Content */}
      <Card className="glass">
        <Tabs
          activeKey={activeTab}
          onChange={(key) => {
            setActiveTab(key)
            if (key === 'proxies') {
              queryClient.invalidateQueries({ queryKey: ['proxies'] })
            } else {
              queryClient.invalidateQueries({ queryKey: ['proxy-groups'] })
            }
          }}
          items={tabItems}
        />
      </Card>

      {/* Add/Edit Proxy Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            {editingProxy ? <Edit3 className="w-5 h-5 text-indigo-400" /> : <Plus className="w-5 h-5 text-indigo-400" />}
            <span>{editingProxy ? '编辑节点' : '添加节点'}</span>
          </div>
        }
        open={modalOpen}
        onOk={async () => {
          const values = await form.validateFields()
          if (editingProxy) {
            updateProxyMutation.mutate({ id: editingProxy.id, values })
          } else {
            createProxyMutation.mutate(values)
          }
        }}
        onCancel={() => {
          setModalOpen(false)
          setEditingProxy(null)
          form.resetFields()
        }}
        width={600}
        okText={editingProxy ? '保存' : '创建'}
        cancelText="取消"
      >
        <Form form={form} layout="vertical" className="mt-6">
          <Form.Item 
            name="name" 
            label={<span className="text-slate-300">名称</span>}
            rules={[{ required: true, message: '请输入节点名称' }]}
          >
            <Input placeholder="节点名称" />
          </Form.Item>
          <Form.Item 
            name="type" 
            label={<span className="text-slate-300">类型</span>}
            rules={[{ required: true }]} 
            initialValue="ss"
          >
            <Select>
              <Select.Option value="ss">Shadowsocks</Select.Option>
              <Select.Option value="vmess">VMess</Select.Option>
              <Select.Option value="vless">VLESS</Select.Option>
              <Select.Option value="trojan">Trojan</Select.Option>
              <Select.Option value="hysteria2">Hysteria2</Select.Option>
            </Select>
          </Form.Item>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item 
              name="server" 
              label={<span className="text-slate-300">服务器</span>}
              rules={[{ required: true, message: '请输入服务器地址' }]}
            >
              <Input placeholder="服务器地址" />
            </Form.Item>
            <Form.Item 
              name="port" 
              label={<span className="text-slate-300">端口</span>}
              rules={[{ required: true, message: '请输入端口' }]}
            >
              <InputNumber style={{ width: '100%' }} min={1} max={65535} />
            </Form.Item>
          </div>
          <Form.Item 
            name="group_id" 
            label={<span className="text-slate-300">分组</span>}
          >
            <Select allowClear placeholder="选择分组">
              {groupsData?.map(g => (
                <Select.Option key={g.id} value={g.id}>{g.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* Add Group Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-400" />
            <span>添加分组</span>
          </div>
        }
        open={groupModalOpen}
        onOk={async () => {
          const values = await groupForm.validateFields()
          createGroupMutation.mutate(values)
        }}
        onCancel={() => {
          setGroupModalOpen(false)
          groupForm.resetFields()
        }}
        okText="创建"
        cancelText="取消"
      >
        <Form form={groupForm} layout="vertical" className="mt-6">
          <Form.Item 
            name="name" 
            label={<span className="text-slate-300">名称</span>}
            rules={[{ required: true, message: '请输入分组名称' }]}
          >
            <Input placeholder="分组名称" />
          </Form.Item>
          <Form.Item 
            name="type" 
            label={<span className="text-slate-300">类型</span>}
            initialValue="select"
          >
            <Select>
              <Select.Option value="select">手动选择</Select.Option>
              <Select.Option value="url-test">自动测速</Select.Option>
              <Select.Option value="fallback">故障转移</Select.Option>
              <Select.Option value="load-balance">负载均衡</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item 
            name="remark" 
            label={<span className="text-slate-300">备注</span>}
          >
            <Input.TextArea rows={2} placeholder="备注信息" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
