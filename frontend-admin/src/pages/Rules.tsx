import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Tag,
  message,
  Popconfirm,
  Card,
  Tabs,
  Empty,
} from 'antd'
import {
  Plus,
  Edit3,
  Trash2,
  GitBranch,
  Link,
  Shield,
} from 'lucide-react'
import { rulesApi, userProxiesApi, usersApi, proxyGroupsApi } from '../services/api'
import { Rule, UserProxy, User, ProxyGroup } from '../types'

export default function RulesPage() {
  const [activeTab, setActiveTab] = useState('rules')
  const [modalOpen, setModalOpen] = useState(false)
  const [mappingModalOpen, setMappingModalOpen] = useState(false)
  const [editingRule, setEditingRule] = useState<Rule | null>(null)
  const [form] = Form.useForm()
  const [mappingForm] = Form.useForm()
  const queryClient = useQueryClient()

  const { data: rulesData, isLoading } = useQuery({
    queryKey: ['rules'],
    queryFn: async () => {
      const res = await rulesApi.list()
      return res.data.data as Rule[]
    },
  })

  const { data: userProxiesData } = useQuery({
    queryKey: ['user-proxies'],
    queryFn: async () => {
      const res = await userProxiesApi.list()
      return res.data.data as UserProxy[]
    },
  })

  const { data: usersData } = useQuery({
    queryKey: ['users-all'],
    queryFn: async () => {
      const res = await usersApi.list({ page: 1, page_size: 1000 })
      return res.data.data as User[]
    },
  })

  const { data: groupsData } = useQuery({
    queryKey: ['proxy-groups'],
    queryFn: async () => {
      const res = await proxyGroupsApi.list()
      return res.data.data as ProxyGroup[]
    },
  })

  const createRuleMutation = useMutation({
    mutationFn: (values: any) => rulesApi.create(values),
    onSuccess: () => {
      message.success('创建成功')
      setModalOpen(false)
      form.resetFields()
      queryClient.invalidateQueries({ queryKey: ['rules'] })
    },
  })

  const updateRuleMutation = useMutation({
    mutationFn: ({ id, values }: { id: number; values: any }) =>
      rulesApi.update(id, values),
    onSuccess: () => {
      message.success('更新成功')
      setModalOpen(false)
      setEditingRule(null)
      form.resetFields()
      queryClient.invalidateQueries({ queryKey: ['rules'] })
    },
  })

  const deleteRuleMutation = useMutation({
    mutationFn: (id: number) => rulesApi.delete(id),
    onSuccess: () => {
      message.success('删除成功')
      queryClient.invalidateQueries({ queryKey: ['rules'] })
    },
  })

  const setUserProxyMutation = useMutation({
    mutationFn: (data: { user_id: number; group_id?: number }) =>
      userProxiesApi.set(data),
    onSuccess: () => {
      message.success('设置成功')
      setMappingModalOpen(false)
      mappingForm.resetFields()
      queryClient.invalidateQueries({ queryKey: ['user-proxies'] })
    },
  })

  const ruleTypeOptions = [
    { value: 'DOMAIN', label: '域名' },
    { value: 'DOMAIN-SUFFIX', label: '域名后缀' },
    { value: 'DOMAIN-KEYWORD', label: '域名关键字' },
    { value: 'IP-CIDR', label: 'IP 段' },
    { value: 'GEOIP', label: 'GeoIP' },
    { value: 'GEOSITE', label: 'GeoSite' },
    { value: 'PROCESS-NAME', label: '进程名' },
  ]

  const getTargetStyle = (target: string) => {
    if (target === 'DIRECT') return { bg: 'rgba(16, 185, 129, 0.15)', text: '#34D399' }
    if (target === 'REJECT') return { bg: 'rgba(239, 68, 68, 0.15)', text: '#F87171' }
    return { bg: 'rgba(245, 158, 11, 0.15)', text: '#FBBF24' }
  }

  const ruleColumns = [
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 160,
      render: (type: string) => (
        <Tag style={{ 
          background: 'rgba(59, 130, 246, 0.15)', 
          color: '#60A5FA', 
          border: 'none',
          fontFamily: 'var(--font-mono)',
        }}>
          {type}
        </Tag>
      ),
    },
    {
      title: '匹配值',
      dataIndex: 'payload',
      key: 'payload',
      ellipsis: true,
      render: (payload: string) => (
        <span className="font-mono text-slate-300">{payload}</span>
      ),
    },
    {
      title: '目标',
      dataIndex: 'target',
      key: 'target',
      width: 150,
      render: (target: string) => {
        const style = getTargetStyle(target)
        return (
          <Tag style={{ background: style.bg, color: style.text, border: 'none' }}>
            {target}
          </Tag>
        )
      },
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (priority: number) => (
        <span className="font-mono text-cyan-400">{priority}</span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 80,
      render: (enabled: boolean) => (
        <span className={`status-dot ${enabled ? 'online' : 'offline'}`} />
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: Rule) => (
        <div className="flex items-center gap-1">
          <span
            className="p-2 rounded-md cursor-pointer transition-all duration-200 hover:bg-indigo-500/20"
            onClick={() => {
              setEditingRule(record)
              form.setFieldsValue(record)
              setModalOpen(true)
            }}
          >
            <Edit3 className="w-4 h-4 text-slate-400 hover:text-indigo-400" />
          </span>
          <Popconfirm
            title="确定删除该规则？"
            onConfirm={() => deleteRuleMutation.mutate(record.id)}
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

  const mappingColumns = [
    {
      title: '用户',
      key: 'user',
      render: (_: any, record: UserProxy) => (
        <div className="flex items-center gap-3">
          <div 
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium"
            style={{
              background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
            }}
          >
            {record.user?.username?.charAt(0).toUpperCase() || '?'}
          </div>
          <span className="text-white">{record.user?.username || '-'}</span>
        </div>
      ),
    },
    {
      title: '出口节点/分组',
      key: 'target',
      render: (_: any, record: UserProxy) => {
        if (record.group) {
          return (
            <Tag style={{ 
              background: 'rgba(139, 92, 246, 0.15)', 
              color: '#A78BFA', 
              border: 'none' 
            }}>
              {record.group.name}
            </Tag>
          )
        }
        if (record.proxy) {
          return (
            <Tag style={{ 
              background: 'rgba(16, 185, 129, 0.15)', 
              color: '#34D399', 
              border: 'none' 
            }}>
              {record.proxy.name}
            </Tag>
          )
        }
        return <span className="text-slate-500">默认</span>
      },
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (priority: number) => (
        <span className="font-mono text-cyan-400">{priority}</span>
      ),
    },
  ]

  const tabItems = [
    {
      key: 'rules',
      label: (
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4" />
          <span>路由规则</span>
        </div>
      ),
      children: (
        <div className="space-y-4">
          <Button
            type="primary"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setEditingRule(null)
              form.resetFields()
              setModalOpen(true)
            }}
          >
            添加规则
          </Button>
          <Table
            columns={ruleColumns}
            dataSource={rulesData}
            rowKey="id"
            loading={isLoading}
            pagination={false}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={<span className="text-slate-500">暂无规则数据</span>}
                >
                  <Button type="primary" onClick={() => setModalOpen(true)}>
                    添加第一条规则
                  </Button>
                </Empty>
              ),
            }}
          />
        </div>
      ),
    },
    {
      key: 'user-proxies',
      label: (
        <div className="flex items-center gap-2">
          <Link className="w-4 h-4" />
          <span>用户出口映射</span>
        </div>
      ),
      children: (
        <div className="space-y-4">
          <Button
            type="primary"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              mappingForm.resetFields()
              setMappingModalOpen(true)
            }}
          >
            设置映射
          </Button>
          <Table
            columns={mappingColumns}
            dataSource={userProxiesData}
            rowKey="id"
            pagination={false}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={<span className="text-slate-500">暂无映射数据</span>}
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
            background: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)',
          }}
        >
          <GitBranch className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">路由规则</h1>
          <p className="text-slate-400 text-sm">配置流量路由策略</p>
        </div>
      </div>

      {/* Content */}
      <Card className="glass">
        <Tabs
          activeKey={activeTab}
          onChange={(key) => {
            setActiveTab(key)
            if (key === 'rules') {
              queryClient.invalidateQueries({ queryKey: ['rules'] })
            } else {
              queryClient.invalidateQueries({ queryKey: ['user-proxies'] })
            }
          }}
          items={tabItems}
        />
      </Card>

      {/* Rule Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            {editingRule ? <Edit3 className="w-5 h-5 text-indigo-400" /> : <Plus className="w-5 h-5 text-indigo-400" />}
            <span>{editingRule ? '编辑规则' : '添加规则'}</span>
          </div>
        }
        open={modalOpen}
        onOk={async () => {
          const values = await form.validateFields()
          if (editingRule) {
            updateRuleMutation.mutate({ id: editingRule.id, values })
          } else {
            createRuleMutation.mutate(values)
          }
        }}
        onCancel={() => {
          setModalOpen(false)
          setEditingRule(null)
          form.resetFields()
        }}
        okText={editingRule ? '保存' : '创建'}
        cancelText="取消"
      >
        <Form form={form} layout="vertical" className="mt-6">
          <Form.Item 
            name="type" 
            label={<span className="text-slate-300">类型</span>}
            rules={[{ required: true, message: '请选择规则类型' }]}
          >
            <Select options={ruleTypeOptions} placeholder="选择规则类型" />
          </Form.Item>
          <Form.Item 
            name="payload" 
            label={<span className="text-slate-300">匹配值</span>}
            rules={[{ required: true, message: '请输入匹配值' }]}
          >
            <Input placeholder="例如: google.com" className="font-mono" />
          </Form.Item>
          <Form.Item 
            name="target" 
            label={<span className="text-slate-300">目标</span>}
            rules={[{ required: true, message: '请选择目标' }]}
          >
            <Select placeholder="选择目标">
              <Select.Option value="DIRECT">直连 (DIRECT)</Select.Option>
              <Select.Option value="REJECT">拒绝 (REJECT)</Select.Option>
              <Select.Option value="PROXY">代理 (PROXY)</Select.Option>
              {groupsData?.map(g => (
                <Select.Option key={g.name} value={g.name}>{g.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item 
            name="priority" 
            label={<span className="text-slate-300">优先级</span>}
            initialValue={0}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item 
            name="remark" 
            label={<span className="text-slate-300">备注</span>}
          >
            <Input.TextArea rows={2} placeholder="备注信息" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Mapping Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <Link className="w-5 h-5 text-indigo-400" />
            <span>设置用户出口映射</span>
          </div>
        }
        open={mappingModalOpen}
        onOk={async () => {
          const values = await mappingForm.validateFields()
          setUserProxyMutation.mutate(values)
        }}
        onCancel={() => {
          setMappingModalOpen(false)
          mappingForm.resetFields()
        }}
        okText="保存"
        cancelText="取消"
      >
        <Form form={mappingForm} layout="vertical" className="mt-6">
          <Form.Item 
            name="user_id" 
            label={<span className="text-slate-300">用户</span>}
            rules={[{ required: true, message: '请选择用户' }]}
          >
            <Select placeholder="选择用户">
              {usersData?.map(u => (
                <Select.Option key={u.id} value={u.id}>{u.username}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item 
            name="group_id" 
            label={<span className="text-slate-300">出口分组</span>}
          >
            <Select allowClear placeholder="选择出口分组">
              {groupsData?.map(g => (
                <Select.Option key={g.id} value={g.id}>{g.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
