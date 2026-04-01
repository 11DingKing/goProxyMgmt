import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Card,
  Tabs,
  Button,
  message,
  Upload,
  Spin,
} from 'antd'
import {
  RefreshCw,
  Download,
  Upload as UploadIcon,
  Info,
  Settings,
  Server,
  Activity,
  Clock,
  Cpu,
  HardDrive,
} from 'lucide-react'
import { systemApi } from '../services/api'
import { SystemStatus } from '../types'

export default function SettingsPage() {
  const [uploading, setUploading] = useState(false)
  const queryClient = useQueryClient()

  const { data: status, isLoading } = useQuery({
    queryKey: ['system-status'],
    queryFn: async () => {
      const res = await systemApi.status()
      return res.data.data as SystemStatus
    },
  })

  const reloadMutation = useMutation({
    mutationFn: () => systemApi.reload(),
    onSuccess: () => {
      message.success('配置已重新加载')
      queryClient.invalidateQueries({ queryKey: ['system-status'] })
    },
    onError: () => {
      message.error('重新加载失败')
    },
  })

  const handleBackup = async () => {
    try {
      const res = await systemApi.backup()
      const blob = new Blob([res.data], { type: 'application/json' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `proxyhub-backup-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      window.URL.revokeObjectURL(url)
      message.success('备份文件已下载')
    } catch {
      message.error('备份失败')
    }
  }

  const handleRestore = async (file: File) => {
    setUploading(true)
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      await systemApi.restore(data)
      message.success('恢复成功')
      queryClient.invalidateQueries()
    } catch {
      message.error('恢复失败，请检查备份文件格式')
    } finally {
      setUploading(false)
    }
    return false
  }

  const formatUptime = (seconds: number): string => {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const parts = []
    if (days > 0) parts.push(`${days}天`)
    if (hours > 0) parts.push(`${hours}小时`)
    if (minutes > 0) parts.push(`${minutes}分钟`)
    return parts.join(' ') || '刚刚启动'
  }

  const tabItems = [
    {
      key: 'general',
      label: (
        <div className="flex items-center gap-2">
          <Server className="w-4 h-4" />
          <span>系统信息</span>
        </div>
      ),
      children: isLoading ? (
        <div className="flex justify-center py-12">
          <Spin size="large" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Status Cards */}
          <div className="space-y-4">
            <div 
              className="p-4 rounded-xl"
              style={{
                background: 'rgba(26, 32, 53, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.1)',
              }}
            >
              <div className="flex items-center gap-3 mb-3">
                <Activity className="w-5 h-5 text-indigo-400" />
                <span className="text-slate-300 font-medium">系统状态</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`status-dot ${status?.status === 'running' ? 'online' : 'offline'}`} />
                <span className={status?.status === 'running' ? 'text-emerald-400' : 'text-red-400'}>
                  {status?.status === 'running' ? '运行中' : '异常'}
                </span>
              </div>
            </div>

            <div 
              className="p-4 rounded-xl"
              style={{
                background: 'rgba(26, 32, 53, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.1)',
              }}
            >
              <div className="flex items-center gap-3 mb-3">
                <Server className="w-5 h-5 text-cyan-400" />
                <span className="text-slate-300 font-medium">Mihomo 内核</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`status-dot ${status?.mihomo_running ? 'online' : 'offline'}`} />
                <span className={status?.mihomo_running ? 'text-emerald-400' : 'text-red-400'}>
                  {status?.mihomo_running ? '运行中' : '未运行'}
                </span>
              </div>
            </div>

            <div 
              className="p-4 rounded-xl"
              style={{
                background: 'rgba(26, 32, 53, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.1)',
              }}
            >
              <div className="flex items-center gap-3 mb-3">
                <Clock className="w-5 h-5 text-orange-400" />
                <span className="text-slate-300 font-medium">运行时间</span>
              </div>
              <span className="text-white font-mono">
                {formatUptime(status?.uptime || 0)}
              </span>
            </div>
          </div>

          {/* Info Cards */}
          <div className="space-y-4">
            <div 
              className="p-4 rounded-xl"
              style={{
                background: 'rgba(26, 32, 53, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.1)',
              }}
            >
              <div className="flex items-center gap-3 mb-3">
                <Info className="w-5 h-5 text-purple-400" />
                <span className="text-slate-300 font-medium">版本信息</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">版本</span>
                  <span className="text-white font-mono">{status?.version}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Go 版本</span>
                  <span className="text-white font-mono text-xs">{status?.go_version}</span>
                </div>
              </div>
            </div>

            <div 
              className="p-4 rounded-xl"
              style={{
                background: 'rgba(26, 32, 53, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.1)',
              }}
            >
              <div className="flex items-center gap-3 mb-3">
                <Cpu className="w-5 h-5 text-emerald-400" />
                <span className="text-slate-300 font-medium">运行环境</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">操作系统</span>
                  <span className="text-white font-mono">{status?.os}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">架构</span>
                  <span className="text-white font-mono">{status?.arch}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'actions',
      label: (
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4" />
          <span>操作</span>
        </div>
      ),
      children: (
        <div className="space-y-6">
          {/* Reload Config */}
          <div 
            className="p-6 rounded-xl"
            style={{
              background: 'rgba(26, 32, 53, 0.8)',
              border: '1px solid rgba(148, 163, 184, 0.1)',
            }}
          >
            <div className="flex items-start gap-4">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(99, 102, 241, 0.2)' }}
              >
                <RefreshCw className="w-6 h-6 text-indigo-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white mb-1">重载配置</h3>
                <p className="text-slate-400 text-sm mb-4">
                  重新加载 Mihomo 配置，使更改生效（无需重启服务）
                </p>
                <Button
                  type="primary"
                  icon={<RefreshCw className="w-4 h-4" />}
                  onClick={() => reloadMutation.mutate()}
                  loading={reloadMutation.isPending}
                >
                  重载配置
                </Button>
              </div>
            </div>
          </div>

          {/* Backup */}
          <div 
            className="p-6 rounded-xl"
            style={{
              background: 'rgba(26, 32, 53, 0.8)',
              border: '1px solid rgba(148, 163, 184, 0.1)',
            }}
          >
            <div className="flex items-start gap-4">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(16, 185, 129, 0.2)' }}
              >
                <Download className="w-6 h-6 text-emerald-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white mb-1">备份配置</h3>
                <p className="text-slate-400 text-sm mb-4">
                  导出所有配置数据（用户、节点、规则等）
                </p>
                <Button
                  icon={<Download className="w-4 h-4" />}
                  onClick={handleBackup}
                >
                  下载备份
                </Button>
              </div>
            </div>
          </div>

          {/* Restore */}
          <div 
            className="p-6 rounded-xl"
            style={{
              background: 'rgba(26, 32, 53, 0.8)',
              border: '1px solid rgba(148, 163, 184, 0.1)',
            }}
          >
            <div className="flex items-start gap-4">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(245, 158, 11, 0.2)' }}
              >
                <UploadIcon className="w-6 h-6 text-amber-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white mb-1">恢复配置</h3>
                <p className="text-slate-400 text-sm mb-4">
                  从备份文件恢复配置数据
                </p>
                <Upload
                  accept=".json"
                  showUploadList={false}
                  beforeUpload={handleRestore}
                >
                  <Button
                    icon={<UploadIcon className="w-4 h-4" />}
                    loading={uploading}
                  >
                    上传备份文件
                  </Button>
                </Upload>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'about',
      label: (
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4" />
          <span>关于</span>
        </div>
      ),
      children: (
        <div 
          className="p-12 rounded-xl text-center"
          style={{
            background: 'rgba(26, 32, 53, 0.8)',
            border: '1px solid rgba(148, 163, 184, 0.1)',
          }}
        >
          <div 
            className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6"
            style={{
              background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
              boxShadow: '0 0 40px rgba(99, 102, 241, 0.4)',
            }}
          >
            <HardDrive className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gradient mb-2">ProxyHub</h2>
          <p className="text-slate-400 mb-1">多账号多出口代理配置管理平台</p>
          <p className="text-slate-500 text-sm mb-8">版本 1.0.0</p>
          
          <div className="flex items-center justify-center gap-4 text-sm text-slate-500">
            <span>基于 Mihomo 内核</span>
            <span>·</span>
            <span>Go + React</span>
            <span>·</span>
            <span>Docker 部署</span>
          </div>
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
            background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%)',
          }}
        >
          <Settings className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">系统设置</h1>
          <p className="text-slate-400 text-sm">系统信息与配置管理</p>
        </div>
      </div>

      {/* Content */}
      <Card className="glass">
        <Tabs items={tabItems} />
      </Card>
    </div>
  )
}
