import { useQuery } from '@tanstack/react-query'
import { Card, Progress } from 'antd'
import {
  Users,
  Globe,
  GitBranch,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Server,
  Clock,
  Cpu,
} from 'lucide-react'
import { systemApi } from '../services/api'
import { SystemStats, SystemStatus } from '../types'

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (days > 0) return `${days}天 ${hours}小时`
  if (hours > 0) return `${hours}小时 ${minutes}分钟`
  return `${minutes}分钟`
}

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: React.ReactNode
  trend?: { value: number; positive: boolean }
  color: 'purple' | 'cyan' | 'green' | 'orange' | 'pink' | 'blue'
}

function StatCard({ title, value, subtitle, icon, trend, color }: StatCardProps) {
  const gradients: Record<string, string> = {
    purple: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
    cyan: 'linear-gradient(135deg, #06B6D4 0%, #22D3EE 100%)',
    green: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)',
    orange: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)',
    pink: 'linear-gradient(135deg, #EC4899 0%, #F472B6 100%)',
    blue: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
  }

  return (
    <div 
      className="rounded-2xl p-6 relative overflow-hidden transition-all duration-300 hover:translate-y-[-4px] cursor-pointer"
      style={{
        background: gradients[color],
        boxShadow: '0 10px 40px -10px rgba(0, 0, 0, 0.5)',
      }}
    >
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-32 h-32 opacity-20">
        <div className="absolute top-4 right-4 w-24 h-24 border-2 border-white/30 rounded-full" />
        <div className="absolute top-8 right-8 w-16 h-16 border-2 border-white/20 rounded-full" />
      </div>

      {/* Icon */}
      <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4">
        {icon}
      </div>

      {/* Value */}
      <div className="text-3xl font-bold text-white mb-1">
        {value}
      </div>

      {/* Title */}
      <div className="text-white/80 text-sm font-medium mb-2">
        {title}
      </div>

      {/* Trend or Subtitle */}
      {trend && (
        <div className={`flex items-center gap-1 text-sm ${trend.positive ? 'text-emerald-200' : 'text-red-200'}`}>
          {trend.positive ? (
            <ArrowUpRight className="w-4 h-4" />
          ) : (
            <ArrowDownRight className="w-4 h-4" />
          )}
          <span>{trend.value}%</span>
          <span className="text-white/60 ml-1">较上周</span>
        </div>
      )}
      {subtitle && !trend && (
        <div className="text-white/60 text-sm">{subtitle}</div>
      )}
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton h-40 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="skeleton h-80 rounded-2xl" />
        <div className="skeleton h-80 rounded-2xl" />
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { data: statusData, isLoading: statusLoading } = useQuery({
    queryKey: ['system-status'],
    queryFn: async () => {
      const res = await systemApi.status()
      return res.data.data as SystemStatus
    },
    refetchInterval: 5000,
  })

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['system-stats'],
    queryFn: async () => {
      const res = await systemApi.stats()
      return res.data.data as SystemStats
    },
    refetchInterval: 5000,
  })

  if (statusLoading || statsLoading) {
    return <LoadingSkeleton />
  }

  const stats = statsData || {
    user_count: 0,
    active_user_count: 0,
    proxy_count: 0,
    rule_count: 0,
    connection_count: 0,
    upload_total: 0,
    download_total: 0,
    memory_usage: 0,
  }

  const status = statusData || {
    status: 'unknown',
    uptime: 0,
    mihomo_running: false,
    version: '-',
    go_version: '-',
    os: '-',
    arch: '-',
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">仪表盘</h1>
          <p className="text-slate-400 text-sm">系统运行状态与数据概览</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className={`status-dot ${status.mihomo_running ? 'online' : 'offline'}`} />
          <span className="text-slate-400">
            {status.mihomo_running ? '系统运行中' : '系统已停止'}
          </span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="用户总数"
          value={stats.user_count}
          subtitle={`${stats.active_user_count} 个活跃`}
          icon={<Users className="w-6 h-6 text-white" />}
          color="purple"
        />
        <StatCard
          title="代理节点"
          value={stats.proxy_count}
          subtitle="在线节点"
          icon={<Globe className="w-6 h-6 text-white" />}
          color="cyan"
        />
        <StatCard
          title="路由规则"
          value={stats.rule_count}
          subtitle="已配置"
          icon={<GitBranch className="w-6 h-6 text-white" />}
          color="orange"
        />
        <StatCard
          title="活跃连接"
          value={stats.connection_count}
          subtitle="实时连接数"
          icon={<Activity className="w-6 h-6 text-white" />}
          color="green"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Traffic Stats */}
        <Card 
          title={
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-400" />
              <span>流量统计</span>
            </div>
          }
          className="glass"
        >
          <div className="space-y-6">
            {/* Upload */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                  <span className="text-slate-400 text-sm">上传流量</span>
                </div>
                <span className="text-white font-mono font-medium">
                  {formatBytes(stats.upload_total)}
                </span>
              </div>
              <Progress 
                percent={Math.min(100, (stats.upload_total / (1024 * 1024 * 1024 * 10)) * 100)} 
                showInfo={false}
                strokeColor={{ from: '#10B981', to: '#34D399' }}
                trailColor="rgba(148, 163, 184, 0.1)"
              />
            </div>

            {/* Download */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <ArrowDownRight className="w-4 h-4 text-blue-400" />
                  <span className="text-slate-400 text-sm">下载流量</span>
                </div>
                <span className="text-white font-mono font-medium">
                  {formatBytes(stats.download_total)}
                </span>
              </div>
              <Progress 
                percent={Math.min(100, (stats.download_total / (1024 * 1024 * 1024 * 10)) * 100)} 
                showInfo={false}
                strokeColor={{ from: '#3B82F6', to: '#60A5FA' }}
                trailColor="rgba(148, 163, 184, 0.1)"
              />
            </div>

            {/* Total */}
            <div className="pt-4 border-t border-slate-700/50">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">总流量</span>
                <span className="text-white font-mono font-bold text-lg">
                  {formatBytes(stats.upload_total + stats.download_total)}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* System Status */}
        <Card 
          title={
            <div className="flex items-center gap-2">
              <Server className="w-5 h-5 text-indigo-400" />
              <span>系统状态</span>
            </div>
          }
          className="glass"
        >
          <div className="grid grid-cols-2 gap-6">
            {/* Uptime */}
            <div className="p-4 rounded-xl bg-slate-800/50">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-indigo-400" />
                <span className="text-slate-400 text-sm">运行时间</span>
              </div>
              <div className="text-xl font-bold text-white">
                {formatUptime(status.uptime)}
              </div>
            </div>

            {/* Memory */}
            <div className="p-4 rounded-xl bg-slate-800/50">
              <div className="flex items-center gap-2 mb-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span className="text-slate-400 text-sm">内存使用</span>
              </div>
              <div className="text-xl font-bold text-white">
                {formatBytes(stats.memory_usage)}
              </div>
            </div>

            {/* Version */}
            <div className="p-4 rounded-xl bg-slate-800/50">
              <div className="text-slate-400 text-sm mb-1">版本</div>
              <div className="text-white font-mono">{status.version}</div>
            </div>

            {/* Go Version */}
            <div className="p-4 rounded-xl bg-slate-800/50">
              <div className="text-slate-400 text-sm mb-1">Go 版本</div>
              <div className="text-white font-mono text-sm">{status.go_version}</div>
            </div>

            {/* OS */}
            <div className="p-4 rounded-xl bg-slate-800/50 col-span-2">
              <div className="text-slate-400 text-sm mb-1">运行环境</div>
              <div className="text-white font-mono">
                {status.os} / {status.arch}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card 
        title={
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-indigo-400" />
            <span>快捷操作</span>
          </div>
        }
        className="glass"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: <Users className="w-5 h-5" />, label: '添加用户', color: 'purple' },
            { icon: <Globe className="w-5 h-5" />, label: '添加节点', color: 'cyan' },
            { icon: <GitBranch className="w-5 h-5" />, label: '添加规则', color: 'orange' },
            { icon: <Activity className="w-5 h-5" />, label: '重载配置', color: 'green' },
          ].map((action, i) => (
            <button
              key={i}
              className="flex items-center gap-3 p-4 rounded-xl border border-slate-700/50 bg-slate-800/30 hover:bg-slate-700/50 hover:border-indigo-500/50 transition-all cursor-pointer group"
            >
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform"
                style={{
                  background: action.color === 'purple' ? 'rgba(99, 102, 241, 0.2)' :
                             action.color === 'cyan' ? 'rgba(6, 182, 212, 0.2)' :
                             action.color === 'orange' ? 'rgba(245, 158, 11, 0.2)' :
                             'rgba(16, 185, 129, 0.2)',
                  color: action.color === 'purple' ? '#818CF8' :
                         action.color === 'cyan' ? '#22D3EE' :
                         action.color === 'orange' ? '#FBBF24' :
                         '#34D399',
                }}
              >
                {action.icon}
              </div>
              <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">
                {action.label}
              </span>
            </button>
          ))}
        </div>
      </Card>
    </div>
  )
}
