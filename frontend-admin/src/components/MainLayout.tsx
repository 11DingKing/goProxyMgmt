import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Avatar, Dropdown } from 'antd'
import {
  LayoutDashboard,
  Users,
  Globe,
  GitBranch,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useAuthStore } from '../stores/auth'

const { Header, Sider, Content } = Layout

const menuItems = [
  { key: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" />, label: '仪表盘' },
  { key: '/users', icon: <Users className="w-5 h-5" />, label: '用户管理' },
  { key: '/proxies', icon: <Globe className="w-5 h-5" />, label: '节点管理' },
  { key: '/rules', icon: <GitBranch className="w-5 h-5" />, label: '路由规则' },
  { key: '/settings', icon: <Settings className="w-5 h-5" />, label: '系统设置' },
]

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { username, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const dropdownItems = [
    {
      key: 'logout',
      icon: <LogOut className="w-4 h-4" />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ]

  return (
    <Layout className="min-h-screen">
      {/* Sidebar */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={260}
        collapsedWidth={80}
        className="sidebar fixed left-0 top-0 bottom-0 z-50"
        style={{
          background: 'linear-gradient(180deg, #0F1629 0%, #0A0E1A 100%)',
          borderRight: '1px solid rgba(148, 163, 184, 0.1)',
        }}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-slate-700/50">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                boxShadow: '0 0 20px rgba(99, 102, 241, 0.3)',
              }}
            >
              <Globe className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <span className="text-xl font-bold text-gradient">ProxyHub</span>
            )}
          </div>
        </div>

        {/* Menu */}
        <div className="py-4">
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            style={{ 
              background: 'transparent',
              border: 'none',
            }}
          />
        </div>

        {/* Collapse Button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all hover:bg-slate-700/50"
          style={{
            background: 'rgba(26, 32, 53, 0.8)',
            border: '1px solid rgba(148, 163, 184, 0.1)',
          }}
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronLeft className="w-5 h-5 text-slate-400" />
          )}
        </button>
      </Sider>

      {/* Main Area */}
      <Layout style={{ marginLeft: collapsed ? 80 : 260, transition: 'margin-left 0.2s' }}>
        {/* Header */}
        <Header
          className="sticky top-0 z-40 px-6 flex items-center justify-between"
          style={{
            background: 'rgba(10, 14, 26, 0.8)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
            height: 64,
          }}
        >
          {/* Spacer */}
          <div />

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            {/* User Menu */}
            <Dropdown menu={{ items: dropdownItems }} placement="bottomRight" trigger={['click']}>
              <div className="flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer transition-all hover:bg-slate-700/50"
                style={{
                  background: 'rgba(26, 32, 53, 0.6)',
                  border: '1px solid rgba(148, 163, 184, 0.1)',
                }}
              >
                <Avatar 
                  size={32}
                  style={{ 
                    background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {username?.charAt(0).toUpperCase()}
                </Avatar>
                <div className="hidden md:block">
                  <div className="text-sm font-medium text-slate-200">{username}</div>
                  <div className="text-xs text-slate-500">管理员</div>
                </div>
              </div>
            </Dropdown>
          </div>
        </Header>

        {/* Content */}
        <Content className="p-6 min-h-[calc(100vh-64px)]">
          <div className="animate-fadeIn">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}
